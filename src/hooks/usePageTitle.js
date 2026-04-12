import { useEffect } from "react";

export default function usePageTitle(title) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | CareerCraft` : "CareerCraft — AI Career Guidance";
    return () => {
      document.title = prevTitle;
    };
  }, [title]);
}
