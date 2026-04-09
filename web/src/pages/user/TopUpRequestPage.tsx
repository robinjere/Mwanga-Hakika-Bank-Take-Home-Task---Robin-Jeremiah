import PageHeader from '@/components/common/PageHeader';
import TopUpRequestForm from '@/components/forms/TopUpRequestForm';

export default function TopUpRequestPage() {
  return (
    <div>
      <PageHeader title="Request Top-Up" description="Request funds to be added to your wallet" />
      <TopUpRequestForm />
    </div>
  );
}
