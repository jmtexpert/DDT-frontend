import Link from 'next/link';
import { memo } from 'react';

const Page = () => {
  return (
    <div>
      <h2>
        <Link href={'/step-4'} />
      </h2>
    </div>
  );
};

export default memo(Page);