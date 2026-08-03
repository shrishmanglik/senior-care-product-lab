import { ProductLab } from "@/components/product-lab";

export default function Home() {
  const commitSha = process.env.NEXT_PUBLIC_COMMIT_SHA ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "local-unbound";
  return <ProductLab commitSha={commitSha} />;
}
