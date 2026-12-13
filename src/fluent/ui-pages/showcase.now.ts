import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import showcasePage from '../../client/index.html'

UiPage({
    $id: Now.ID['showcase-page'],
    endpoint: 'x_2350307_twdaisy_showcase.do',
    description: 'Tailwind CSS + daisyUI showcase',
    category: 'general',
    html: showcasePage,
    direct: true,
})
