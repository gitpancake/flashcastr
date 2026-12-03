"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { clsx } from "clsx";
import type { ComponentPropsWithoutRef } from "react";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogTitle({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={clsx("font-pixel text-foreground mb-3", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={clsx("text-sm text-muted", className)} {...props} />;
}

interface DialogContentProps extends ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  placement?: "center" | "top";
}

export function DialogContent({ className, placement = "center", children, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 data-[state=open]:animate-fade-in" />
      <DialogPrimitive.Content
        className={clsx(
          "fixed left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 max-h-[90dvh] overflow-y-auto",
          "bg-surface border-2 border-foreground p-4 font-mono text-foreground",
          placement === "center" ? "top-1/2 -translate-y-1/2" : "top-20",
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
