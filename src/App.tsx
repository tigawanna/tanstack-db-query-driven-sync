import { RouterProvider } from "@tanstack/react-router";
import { useEffect } from "react";
import { queryClient, router } from "./main";

export function App() {
    useEffect(() => {
      document.documentElement.dataset.style = "vertical";
    }, []);

  
    return (
      <>
        <RouterProvider
          router={router}
          defaultPreload="intent"
          context={{
            queryClient,
            viewer: undefined,
          }}
        />
      </>
    );
  }
