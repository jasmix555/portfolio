import type { GetStaticPaths, GetStaticProps } from "next";
import { records } from "@/data/records";
import Portfolio from "../index";

export const getStaticPaths: GetStaticPaths = () => ({
  paths: records.map((r) => ({ params: { slug: r.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = () => ({ props: {} });

export default Portfolio;
