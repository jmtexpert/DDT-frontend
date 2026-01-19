import StepProvider from "@/context/steps/StepProvider";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
        <StepProvider>

      {children}
        </StepProvider>
    </div>
  );
};

export default Layout;