import { Portfolio } from "@/components/layout/Portfolio";
import { site } from "@/config/site";

export default function HomePage() {
  const year = Math.max(
    site.launchYear,
    Number(
      new Intl.DateTimeFormat("en", {
        year: "numeric",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(),
    ),
  );

  return <Portfolio year={year} />;
}
