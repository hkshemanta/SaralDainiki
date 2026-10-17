import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
import { CheckCircle2, AlertCircle } from "lucide-react";

function getToastIcon(variant?: string) {
  if (variant === "destructive") {
    return <AlertCircle className="h-5 w-5 shrink-0 text-destructive-foreground" />;
  }
  if (variant === "success") {
    return <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />;
  }
  return <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />;
}

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider duration={2500} swipeDirection="up">
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        return (
          <Toast key={id} variant={variant as any} {...props}>
            {getToastIcon(variant as string)}
            <div className="flex-1 min-w-0">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
