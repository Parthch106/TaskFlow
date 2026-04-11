import type { Metadata } from 'next'
import Link from 'next/link'
import { PageTransition } from '@/components/PageTransition'
import { LazyBackground } from '@/components/public/3d/LazyBackground'
import { NavContainer } from '@/components/public/NavContainer'

export const metadata: Metadata = {
  title: 'TaskFlow | Deliver at Scale',
  description: 'Project management platform for modern, high-velocity teams.',
}

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#about', label: 'About' },
]

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-transparent text-foreground transition-colors duration-300 relative overflow-hidden">
      {/* 3D Background Layer */}
      <LazyBackground />
      {/* Navigation */}
      <NavContainer navLinks={navLinks} />

      <main className="flex-1 relative">
        <PageTransition>
          {children}
        </PageTransition>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-4 group">
                <div className="h-8 w-8 transition-transform group-hover:scale-110">
                  <img src="/logo.png" alt="TaskFlow Logo" className="h-full w-full object-contain" />
                </div>
                <span className="font-bold tracking-tight text-lg">TaskFlow</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-xs">
                Empowering teams to ship faster with AI-driven project management and real-time collaboration.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-primary transition-colors">Features</Link></li>
                <li><Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
                <li><Link href="/dashboard/ai-assistant" className="hover:text-primary transition-colors">AI Assistant</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} TaskFlow. Build with velocity.
            </p>
            <div className="flex items-center gap-4 text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors"><span className="sr-only">Twitter</span>𝕏</a>
              <a href="#" className="hover:text-foreground transition-colors"><span className="sr-only">GitHub</span>GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

