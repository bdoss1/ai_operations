import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'Baron Doss | AI Operations',description:'Enterprise AI operations control plane: grounded agents, evaluations, approvals and auditability.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
