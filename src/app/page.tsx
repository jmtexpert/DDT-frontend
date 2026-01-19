'use client';

import api from "@/utils/axios";

export default function Home() {
  const checkCookies = async () => {
    try {
      const res = await api.get('http://localhost:4000/register/validate-user-step', {
        withCredentials:true
      });

      const data = await res.data
      console.log(data);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  return (
    <button onClick={checkCookies}>
      Check cookies
    </button>
  );
}
