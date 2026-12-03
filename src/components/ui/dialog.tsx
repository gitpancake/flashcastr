"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "~/lib/utils";
import type { ComponentPropsWithoutRef } from "react";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogTitle({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("font-pixel text-foreground mb-3", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("text-sm text-muted", className)} {...props} />;
}

interface DialogContentProps extends ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  placement?: "center" | "top";
  hasFadeTransition?: boolean;
}

const FADE_TRANSITION =
  "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-fast";

export function DialogContent({ className, placement = "center", hasFadeTransition = false, children, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn("fixed inset-0 z-50 bg-background/90", hasFadeTransition ? FADE_TRANSITION : "data-[state=open]:animate-fade-in")}
      />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 max-h-[90dvh] overflow-y-auto",
          "bg-surface border-2 border-foreground p-4 text-foreground",
          placement === "center" ? "top-1/2 -translate-y-1/2" : "top-20",
          hasFadeTransition && FADE_TRANSITION,
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
