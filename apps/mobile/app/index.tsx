import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { getToken } from "../lib/api";

export default function Index() {
  const [to, setTo] = useState<string | null>(null);
  useEffect(() => {
    getToken().then((t) => setTo(t ? "/(tabs)/explore" : "/login"));
  }, []);
  if (!to) return null;
  return <Redirect href={to as never} />;
}
