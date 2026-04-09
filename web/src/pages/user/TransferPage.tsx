import PageHeader from '@/components/common/PageHeader';
import TransferForm from '@/components/forms/TransferForm';

export default function TransferPage() {
  return (
    <div>
      <PageHeader title="Transfer Money" description="Send funds to another wallet" />
      <TransferForm />
    </div>
  );
}
