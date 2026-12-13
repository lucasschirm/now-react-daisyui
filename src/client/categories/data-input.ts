import type { ComponentEntry } from '../registry'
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
// { slug: '<slug>', name: '<Name>', category: 'Data input', Page: <Name>Page }
export const dataInput: ComponentEntry[] = [
    { slug: 'calendar', name: 'Calendar', category: 'Data input', Page: CalendarPage },
    { slug: 'checkbox', name: 'Checkbox', category: 'Data input', Page: CheckboxPage },
    { slug: 'fieldset', name: 'Fieldset', category: 'Data input', Page: FieldsetPage },
    { slug: 'file-input', name: 'File input', category: 'Data input', Page: FileInputPage },
    { slug: 'filter', name: 'Filter', category: 'Data input', Page: FilterPage },
    { slug: 'label', name: 'Label', category: 'Data input', Page: LabelPage },
    { slug: 'radio', name: 'Radio', category: 'Data input', Page: RadioPage },
    { slug: 'range', name: 'Range', category: 'Data input', Page: RangePage },
    { slug: 'rating', name: 'Rating', category: 'Data input', Page: RatingPage },
    { slug: 'select', name: 'Select', category: 'Data input', Page: SelectPage },
    { slug: 'input', name: 'Input', category: 'Data input', Page: InputPage },
    { slug: 'textarea', name: 'Textarea', category: 'Data input', Page: TextareaPage },
    { slug: 'toggle', name: 'Toggle', category: 'Data input', Page: TogglePage },
    { slug: 'validator', name: 'Validator', category: 'Data input', Page: ValidatorPage },
    { slug: 'otp', name: 'OTP', category: 'Data input', Page: OtpPage },
]
