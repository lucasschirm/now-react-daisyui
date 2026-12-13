import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Footer is pure CSS: a flex or grid container with footer-title headings on its links. No JavaScript.
export default function FooterPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Footer</h1>
                <p className="text-base-content/70">
                    A site footer with column groups of links. It lays out in columns on wide screens and stacks on narrow ones.
                    Footer is pure CSS, with no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/footer/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Footer documentation
                </a>
            </div>

            <DemoSection title="Columns" description="Link groups laid out in columns (footer-horizontal, the default on wide screens).">
                <footer className="footer rounded-box bg-neutral p-6 text-neutral-content">
                    <nav>
                        <h6 className="footer-title">Services</h6>
                        <a className="link link-hover">Branding</a>
                        <a className="link link-hover">Design</a>
                        <a className="link link-hover">Marketing</a>
                    </nav>
                    <nav>
                        <h6 className="footer-title">Company</h6>
                        <a className="link link-hover">About us</a>
                        <a className="link link-hover">Careers</a>
                        <a className="link link-hover">Press</a>
                    </nav>
                    <nav>
                        <h6 className="footer-title">Legal</h6>
                        <a className="link link-hover">Terms</a>
                        <a className="link link-hover">Privacy</a>
                    </nav>
                </footer>
            </DemoSection>

            <DemoSection title="Centered" description="footer-center stacks the groups in the middle, with the copyright line below.">
                <footer className="footer footer-center rounded-box bg-base-200 p-6 text-base-content">
                    <nav className="grid grid-flow-col gap-4">
                        <a className="link link-hover">About</a>
                        <a className="link link-hover">Contact</a>
                        <a className="link link-hover">Jobs</a>
                    </nav>
                    <aside>
                        <p>Copyright 2026. All rights reserved.</p>
                    </aside>
                </footer>
            </DemoSection>

            <DemoSection title="Vertical" description="footer-vertical stacks each group on its own row, the way narrow screens show it.">
                <footer className="footer footer-vertical rounded-box bg-primary p-6 text-primary-content">
                    <nav>
                        <h6 className="footer-title opacity-100">Resources</h6>
                        <a className="link link-hover">Docs</a>
                        <a className="link link-hover">Blog</a>
                    </nav>
                    <nav>
                        <h6 className="footer-title opacity-100">Social</h6>
                        <a className="link link-hover">Twitter</a>
                        <a className="link link-hover">GitHub</a>
                    </nav>
                </footer>
            </DemoSection>
        </div>
    )
}
