import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { CheckCircle, XCircle, AlertCircle, Info } from "lucide-react"

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg+div]:translate-y-[-3px] [&:has(svg)]:pl-11",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground border-border",
        destructive: "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
        success: "border-green-500/50 text-green-700 bg-green-50 [&>svg]:text-green-600 dark:border-green-500 dark:text-green-400 dark:bg-green-950",
        warning: "border-yellow-500/50 text-yellow-700 bg-yellow-50 [&>svg]:text-yellow-600 dark:border-yellow-500 dark:text-yellow-400 dark:bg-yellow-950",
        info: "border-blue-500/50 text-blue-700 bg-blue-50 [&>svg]:text-blue-600 dark:border-blue-500 dark:text-blue-400 dark:bg-blue-950",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
  type?: "default" | "destructive" | "success" | "warning" | "info" | "error" // ✅ Add type prop
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, type, children, ...props }, ref) => {
    // ✅ Map type to variant for backward compatibility
    let finalVariant = variant
    if (type) {
      const typeToVariant = {
        default: "default" as const,
        success: "success" as const,
        error: "destructive" as const,
        destructive: "destructive" as const,
        warning: "warning" as const,
        info: "info" as const,
      }
      finalVariant = typeToVariant[type] || variant
    }

    // ✅ Auto-add icons based on variant
    const getIcon = () => {
      switch (finalVariant) {
        case "success":
          return <CheckCircle className="h-4 w-4" />
        case "destructive":
          return <XCircle className="h-4 w-4" />
        case "warning":
          return <AlertCircle className="h-4 w-4" />
        case "info":
          return <Info className="h-4 w-4" />
        default:
          return null
      }
    }

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(alertVariants({ variant: finalVariant }), className)}
        {...props}
      >
        {getIcon()}
        <div>{children}</div>
      </div>
    )
  }
)
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-medium leading-none tracking-tight", className)}
    {...props}
  />
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }