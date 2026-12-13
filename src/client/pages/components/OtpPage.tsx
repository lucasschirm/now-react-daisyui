import { useRef, useState } from 'react'
import type { KeyboardEvent, JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const CODE_LENGTH = 6

// Entry boxes for a one-time code. Each box is its own daisyUI otp label with one span and one input, so focus can
// move from box to box. Typing a digit moves focus forward, and Backspace on an empty box moves focus back.
function CodeEntry(): JSX.Element {
    const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
    const inputs = useRef<(HTMLInputElement | null)[]>([])

    function setDigit(index: number, value: string): void {
        const digit = value.replace(/\D/g, '').slice(-1)
        setDigits((current) => current.map((item, position) => (position === index ? digit : item)))
        if (digit !== '' && index < CODE_LENGTH - 1) {
            inputs.current[index + 1]?.focus()
        }
    }

    function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
        if (event.key === 'Backspace' && digits[index] === '' && index > 0) {
            event.preventDefault()
            inputs.current[index - 1]?.focus()
            setDigits((current) => current.map((item, position) => (position === index - 1 ? '' : item)))
        }
    }

    const code = digits.join('')
    return (
        <div className="flex flex-col items-start gap-3">
            <div className="flex gap-2">
                {digits.map((digit, index) => (
                    <label key={index} className="otp otp-md">
                        <span></span>
                        <input
                            ref={(element) => {
                                inputs.current[index] = element
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete={index === 0 ? 'one-time-code' : 'off'}
                            aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                            value={digit}
                            onChange={(event) => setDigit(index, event.target.value)}
                            onKeyDown={(event) => handleKeyDown(index, event)}
                        />
                    </label>
                ))}
            </div>
            <p className="text-sm text-base-content/70">
                Code: {code.length === CODE_LENGTH ? code : `${code || 'none'} (${code.length} of ${CODE_LENGTH} digits)`}
            </p>
        </div>
    )
}

export default function OtpPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">OTP</h1>
                <p className="text-base-content/70">
                    A one-time code input shows a row of boxes, one per digit. Type a digit to move to the next box. Press
                    Backspace on an empty box to move back. The full code is shown below the boxes.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/otp/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI OTP documentation
                </a>
            </div>

            <DemoSection title="Six digits" description="Type digits. Focus moves to the next box, and Backspace moves back.">
                <CodeEntry />
            </DemoSection>

            <DemoSection title="Sizes" description="The size class goes on each label. The default is otp-md.">
                <div className="flex flex-col items-start gap-4">
                    <div className="flex gap-2">
                        <label className="otp otp-xs"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Extra small digit" /></label>
                        <label className="otp otp-xs"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Extra small digit" /></label>
                    </div>
                    <div className="flex gap-2">
                        <label className="otp otp-sm"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Small digit" /></label>
                        <label className="otp otp-sm"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Small digit" /></label>
                    </div>
                    <div className="flex gap-2">
                        <label className="otp otp-lg"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Large digit" /></label>
                        <label className="otp otp-lg"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Large digit" /></label>
                    </div>
                    <div className="flex gap-2">
                        <label className="otp otp-xl"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Extra large digit" /></label>
                        <label className="otp otp-xl"><span></span><input type="text" inputMode="numeric" maxLength={1} aria-label="Extra large digit" /></label>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="A color class sets the focus color of each box.">
                <div className="flex flex-col items-start gap-4">
                    <label className="otp otp-primary"><span></span><span></span><span></span><span></span><input type="text" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" aria-label="Primary code" /></label>
                    <label className="otp otp-success"><span></span><span></span><span></span><span></span><input type="text" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" aria-label="Success code" /></label>
                    <label className="otp otp-error"><span></span><span></span><span></span><span></span><input type="text" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" aria-label="Error code" /></label>
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks typing.">
                <label className="otp"><span></span><span></span><span></span><span></span><input type="text" inputMode="numeric" maxLength={4} disabled aria-label="Disabled code" /></label>
            </DemoSection>
        </div>
    )
}
