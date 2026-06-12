import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-gray-100 text-gray-800',
        statusNew: 'bg-blue-100 text-blue-800',
        statusInProgress: 'bg-amber-100 text-amber-800',
        statusResolved: 'bg-emerald-100 text-emerald-800',
        priorityHigh: 'bg-red-100 text-red-800',
        priorityMedium: 'bg-orange-100 text-orange-800',
        priorityLow: 'bg-green-100 text-green-800',
        sentimentAngry: 'bg-red-100 text-red-800',
        sentimentNeutral: 'bg-gray-100 text-gray-800',
        sentimentHappy: 'bg-emerald-100 text-emerald-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };