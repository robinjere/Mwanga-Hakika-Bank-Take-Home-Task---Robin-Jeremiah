import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { rejectReasonSchema, type RejectReasonFormData } from '@/schemas/topupSchemas';
import { useRejectTopUp } from '@/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AxiosError } from 'axios';

interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
}

interface RejectReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
}

export default function RejectReasonDialog({
  open,
  onOpenChange,
  requestId,
}: RejectReasonDialogProps) {
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const rejectTopUp = useRejectTopUp();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectReasonFormData>({
    resolver: zodResolver(rejectReasonSchema),
  });

  const onSubmit = (data: RejectReasonFormData) => {
    rejectTopUp.mutate(
      {
        requestId,
        rejectionReason: data.rejectionReason,
        idempotencyKey,
      },
      {
        onSuccess: () => {
          toast.success('Top-up request rejected');
          reset();
          onOpenChange(false);
        },
        onError: (err) => {
          const axiosErr = err as AxiosError<ProblemDetail>;
          const detail = axiosErr.response?.data?.detail ?? 'Failed to reject request';
          toast.error(detail);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject Top-Up Request</DialogTitle>
          <DialogDescription>
            Provide a reason for rejecting this request. The user will see this reason.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rejectionReason">Reason</Label>
            <Textarea
              id="rejectionReason"
              placeholder="Enter rejection reason…"
              rows={3}
              {...register('rejectionReason')}
            />
            {errors.rejectionReason && (
              <p className="text-xs text-destructive">{errors.rejectionReason.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={rejectTopUp.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={rejectTopUp.isPending}
            >
              {rejectTopUp.isPending ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Rejecting…
                </>
              ) : (
                'Reject'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
