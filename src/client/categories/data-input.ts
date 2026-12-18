import type { ComponentEntry } from '../registry'
import { AlignLeft, Calendar, ChevronsUpDown, FileUp, Frame, Funnel, KeyRound, Radio, ShieldCheck, SlidersHorizontal, SquareCheck, Star, Tag, TextCursorInput, ToggleLeft } from 'lucide-react'
import CalendarPage from '../pages/components/CalendarPage'
import CheckboxPage from '../pages/components/CheckboxPage'
import FieldsetPage from '../pages/components/FieldsetPage'
import FileInputPage from '../pages/components/FileInputPage'
import FilterPage from '../pages/components/FilterPage'
import LabelPage from '../pages/components/LabelPage'
import RadioPage from '../pages/components/RadioPage'
import RangePage from '../pages/components/RangePage'
import RatingPage from '../pages/components/RatingPage'
import SelectPage from '../pages/components/SelectPage'
import InputPage from '../pages/components/InputPage'
import TextareaPage from '../pages/components/TextareaPage'
import TogglePage from '../pages/components/TogglePage'
import ValidatorPage from '../pages/components/ValidatorPage'
import OtpPage from '../pages/components/OtpPage'

// Data input component pages (Task 10). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Data input', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const dataInput: ComponentEntry[] = [
    { slug: 'calendar', name: 'Calendar', category: 'Data input', icon: Calendar, subtitle: 'Pick a date or a range from a month', Page: CalendarPage },
    { slug: 'checkbox', name: 'Checkbox', category: 'Data input', icon: SquareCheck, subtitle: 'Pick one or more options', Page: CheckboxPage },
    { slug: 'fieldset', name: 'Fieldset', category: 'Data input', icon: Frame, subtitle: 'Groups related form controls under a legend', Page: FieldsetPage },
    { slug: 'file-input', name: 'File input', category: 'Data input', icon: FileUp, subtitle: 'Choose one or more files from the device', Page: FileInputPage },
    { slug: 'filter', name: 'Filter', category: 'Data input', icon: Funnel, subtitle: 'A set of buttons where one is chosen at a time', Page: FilterPage },
    { slug: 'label', name: 'Label', category: 'Data input', icon: Tag, subtitle: 'Text attached to a form control', Page: LabelPage },
    { slug: 'radio', name: 'Radio', category: 'Data input', icon: Radio, subtitle: 'Pick one option from a group', Page: RadioPage },
    { slug: 'range', name: 'Range', category: 'Data input', icon: SlidersHorizontal, subtitle: 'Pick a number between a minimum and a maximum', Page: RangePage },
    { slug: 'rating', name: 'Rating', category: 'Data input', icon: Star, subtitle: 'A row of stars', Page: RatingPage },
    { slug: 'select', name: 'Select', category: 'Data input', icon: ChevronsUpDown, subtitle: 'A native dropdown for picking one option', Page: SelectPage },
    { slug: 'input', name: 'Input', category: 'Data input', icon: TextCursorInput, subtitle: 'A field for a single line of text', Page: InputPage },
    { slug: 'textarea', name: 'Textarea', category: 'Data input', icon: AlignLeft, subtitle: 'A field for several lines of text', Page: TextareaPage },
    { slug: 'toggle', name: 'Toggle', category: 'Data input', icon: ToggleLeft, subtitle: 'A switch for an on or off setting', Page: TogglePage },
    { slug: 'validator', name: 'Validator', category: 'Data input', icon: ShieldCheck, subtitle: 'An input with a hint shown while it is invalid', Page: ValidatorPage },
    { slug: 'otp', name: 'OTP', category: 'Data input', icon: KeyRound, subtitle: 'A one-time code input, one box per digit', Page: OtpPage },
]
