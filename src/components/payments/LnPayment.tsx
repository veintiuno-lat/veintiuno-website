import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { QRCodeSVG } from "qrcode.react";
import { Zap, Copy, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useNIP57 } from "@/hooks/use-nip57";
import { Separator } from "../ui/separator";

interface LnPaymentProps {
  lightningAddress: string;
  npub?: string;
}

const LnPayment: React.FC<LnPaymentProps> = ({ lightningAddress, npub }) => {
  const [step, setStep] = useState<
    "input" | "loading" | "waiting" | "success" | "error"
  >("input");
  const [amount, setAmount] = useState("21");
  const [invoice, setInvoice] = useState<string | null>(null);
  const [verifyUrl, setVerifyUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const { handleZap, isLoading, signer } = useNIP57({
    communityNpub: npub || "",
    satsAmount: Number(amount),
    onPaymentSuccess: () => {
      setStep("success");
    },
    onPaymentError: (msg) => {
      setErrorMessage(msg);
      setStep("error");
    },
  });

  useEffect(() => {
    if (step !== "waiting" || !verifyUrl) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const pollingIntervalMs = 3000;
    const timeoutMs = 120000;
    const startTime = Date.now();

    const getUrlWithBypass = (url: string) => {
      try {
        const parsed = new URL(url);
        parsed.searchParams.set("t", Date.now().toString());
        return parsed.toString();
      } catch {
        const parsed = new URL(url, window.location.origin);
        parsed.searchParams.set("t", Date.now().toString());
        return parsed.toString();
      }
    };

    const poll = async () => {
      if (cancelled) {
        return;
      }

      if (Date.now() - startTime >= timeoutMs) {
        setErrorMessage(
          "El pago no se confirmó a tiempo. Cierra esta ventana y verifica tu wallet."
        );
        setStep("error");
        setVerifyUrl(null);
        return;
      }

      try {
        const response = await fetch(getUrlWithBypass(verifyUrl), {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Respuesta inválida del servidor de verificación.");
        }

        const data = await response.json();

        if (data?.settled === true) {
          setStep("success");
          setVerifyUrl(null);
          return;
        }
      } catch (error) {
        console.error("Error durante la verificación del pago:", error);
        setErrorMessage(
          "Hubo un problema al verificar el pago. Cierra esta ventana y revisa tu wallet."
        );
        setStep("error");
        setVerifyUrl(null);
        return;
      }

      timeoutId = setTimeout(poll, pollingIntervalMs);
    };

    poll();

    return () => {
      cancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [step, verifyUrl]);

  const handleGenerateInvoice = async () => {
    if (!lightningAddress || !amount || Number(amount) <= 0) {
      setErrorMessage("Por favor, ingresa un monto válido.");
      setStep("error");
      return;
    }
    setStep("loading");
    setErrorMessage("");
    try {
      const [user, domain] = lightningAddress.split("@");
      if (!user || !domain) {
        throw new Error("Dirección Lightning inválida.");
      }

      const lnurlpRes = await fetch(
        `https://${domain}/.well-known/lnurlp/${user}`
      );
      if (!lnurlpRes.ok) {
        throw new Error("No se pudo contactar al proveedor.");
      }
      const lnurlpData = await lnurlpRes.json();
      if (lnurlpData.status === "ERROR") {
        throw new Error(lnurlpData.reason);
      }

      const amountInMillisats = Number(amount) * 1000;
      const callbackUrl = new URL(lnurlpData.callback);
      callbackUrl.searchParams.append("amount", amountInMillisats.toString());

      const invoiceRes = await fetch(callbackUrl.toString());
      if (!invoiceRes.ok) {
        throw new Error("No se pudo generar la factura.");
      }
      const invoiceData = await invoiceRes.json();
      if (invoiceData.status === "ERROR") {
        throw new Error(invoiceData.reason);
      }

      setInvoice(invoiceData.pr);
      setVerifyUrl(invoiceData.verify ?? null);

      setStep("waiting");
    } catch (error) {
      console.error("Error generando la factura:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Ocurrió un error desconocido."
      );
      setStep("error");
    }
  };

  const handleCopy = () => {
    if (invoice) {
      navigator.clipboard.writeText(invoice);
      alert("Factura copiada al portapapeles");
    }
  };

  const resetFlow = () => {
    setStep("input");
    setInvoice(null);
    setVerifyUrl(null);
    setErrorMessage("");
  };

  return (
    <Dialog onOpenChange={(open) => !open && resetFlow()}>
      <DialogTrigger asChild>
        <button type='button' className='btn btn-sm btn-primary'>
          Donar
          <Zap className='h-4 w-4' />
        </button>
      </DialogTrigger>
      <DialogContent className='flex max-h-[90vh] flex-col sm:max-w-md'>
        <DialogHeader className='flex-shrink-0 pr-10'>
          <DialogTitle className='flex items-center gap-2'>
            <Zap className='h-5 w-5 text-orange-text' />
            Donar con Lightning
          </DialogTitle>
        </DialogHeader>

        <div className='flex-grow overflow-y-auto'>
          {step === "input" && (
            <div className='grid gap-4 pt-2'>
              <div>
                <label htmlFor='amount' className='field-label'>
                  Monto en sats
                </label>
                <Input
                  id='amount'
                  type='number'
                  inputMode='numeric'
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder='Ej: 21'
                  className='h-14 text-center font-display text-2xl'
                />
              </div>

              <div className='mt-2 flex flex-col-reverse gap-2 sm:flex-row'>
                <DialogClose asChild>
                  <button type='button' className='btn btn-md btn-secondary flex-1'>
                    Cancelar
                  </button>
                </DialogClose>
                <button type='button' onClick={handleGenerateInvoice} className='btn btn-md btn-primary flex-1'>
                  Generar factura
                </button>
              </div>
            </div>
          )}

          {step === "loading" && (
            <div className='flex flex-col items-center justify-center gap-4 p-8' role='status'>
              <Loader2 className='h-12 w-12 animate-spin text-bitcoin' />
              <p className='text-gray-600'>Generando factura...</p>
            </div>
          )}

          {step === "waiting" && invoice && (
            <div className='flex flex-col items-center justify-center gap-4 pt-2'>
              <div className='chip' role='status'>
                <Loader2 className='h-4 w-4 animate-spin text-orange-text' />
                Esperando pago...
              </div>
              <div className='flex-shrink-0 rounded-xl border border-[#D9D9D9] bg-white p-3 shadow-sm'>
                <QRCodeSVG value={invoice} size={220} level={"H"} />
              </div>
              <div className='relative w-full'>
                <label htmlFor='ln-invoice' className='sr-only'>
                  Factura Lightning
                </label>
                <textarea
                  id='ln-invoice'
                  readOnly
                  value={invoice}
                  className='field h-auto resize-none py-2.5 pr-12 font-mono text-xs text-gray-700'
                  rows={4}
                />
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={handleCopy}
                  aria-label='Copiar factura'
                  className='absolute right-1 top-[calc(50%-22px)]'
                >
                  <Copy className='h-4 w-4' />
                </Button>
              </div>
              <div className='w-full text-center'>
                {npub && signer && (
                  <>
                    <div className='my-1 flex items-center'>
                      <Separator className='flex-1' />
                      <span className='px-4 text-sm text-gray-500'>ó</span>
                      <Separator className='flex-1' />
                    </div>
                    <button
                      type='button'
                      onClick={handleZap}
                      className='btn btn-md btn-primary mt-4 w-full'
                      disabled={isLoading}
                    >
                      {isLoading ? <Loader2 className='h-4 w-4 animate-spin' /> : <Zap className='h-4 w-4' />}
                      Zapear
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {step === "success" && (
            <div className='flex flex-col items-center justify-center gap-4 p-8 text-center' role='status'>
              <CheckCircle2 className='h-16 w-16 text-teal-600' />
              <h3 className='display-alt text-3xl text-ink-800'>¡Pago recibido!</h3>
              <p className='text-gray-600'>Gracias por tu donación de {amount} sats.</p>
              <DialogClose asChild>
                <button type='button' className='btn btn-md btn-dark mt-4'>
                  Cerrar
                </button>
              </DialogClose>
            </div>
          )}

          {step === "error" && (
            <div className='flex flex-col items-center justify-center gap-4 p-8 text-center' role='alert'>
              <AlertCircle className='h-12 w-12 text-coral-700' />
              <p className='font-semibold text-ink-800'>Error</p>
              <p className='text-sm text-gray-600'>{errorMessage}</p>
              <button type='button' onClick={resetFlow} className='btn btn-md btn-secondary mt-4 w-full sm:w-auto'>
                Reintentar
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LnPayment;
