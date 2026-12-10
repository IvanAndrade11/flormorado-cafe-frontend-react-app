import {
  ConfigCatProvider,
  createConsoleLogger,
  IAutoPollOptions,
  LogLevel,
  PollingMode,
} from "configcat-react";
import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Navbar } from "@/components/layout";
import { Loader } from "@/components/common";
import { useInit } from "@/hooks/useInit";
import { StaticRouter } from "./StaticRouter";

const options: IAutoPollOptions = {
  logger:
    process.env.NODE_ENV === "development"
      ? createConsoleLogger(LogLevel.Info)
      : undefined,
  pollIntervalSeconds: 10,
  maxInitWaitTimeSeconds: 2,
};

const NavbarWithInit = () => {
  const { loader } = useInit();
  return (
    <>
      <Loader show={loader} />
      <Navbar />
    </>
  );
};

// FMC-0046: client:only en el .astro que la usa — lee localStorage al montar
// el store de Redux, que no existe durante el render en Node de Astro.
export const NavbarIsland = ({ pathname }: { pathname: string }) => (
  <ConfigCatProvider
    sdkKey={process.env.SDK_CNFCT || ""}
    pollingMode={PollingMode.AutoPoll}
    options={options}
  >
    <StaticRouter pathname={pathname}>
      <Provider store={store}>
        <NavbarWithInit />
      </Provider>
    </StaticRouter>
  </ConfigCatProvider>
);
