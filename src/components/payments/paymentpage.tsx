// 'use client';

// import { PageLoader } from '@/components/loader';
// import StripeProvider from '@/context/providers/StripeProvider';
// import { StepContext } from '@/context/steps/StepContext';
// import { useRouter } from 'next/navigation';
// import { useContext, useEffect, useState } from 'react';
// import CheckoutForm from './checkoutform';
// export default function Page() {
//   const [clientSecret, setClientSecret] = useState('');

//   useEffect(() => {
//     fetch('http://localhost:4000/payment/create-payment-intent', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ amount: 1000 }), // $10
//     })
//       .then(res => res.json())
//       .then(data => setClientSecret(data.clientSecret));
//   }, []);

//   if (!clientSecret) return <p>Loading...</p>;

//   return (
//     <StripeProvider clientSecret={clientSecret}>
//       <CheckoutForm />
//     </StripeProvider>
//   );
// }
