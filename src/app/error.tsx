'use client';
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){return <section className="wrap"><h1>Something went wrong.</h1><p>Try loading this page again.</p><button className="btn" onClick={reset}>Try again</button></section>}
