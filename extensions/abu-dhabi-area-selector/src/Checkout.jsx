import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import {
    useLocalizationCountry,
    useBuyerJourneyIntercept,
    useCartLines,
    useApplyCartLinesChange,
    useApplyAttributeChange,
    useExtensionEditor,
} from '@shopify/ui-extensions/checkout/preact';

// Area options: value is English name, label is bilingual EN/AR
const ABU_DHABI_AREAS = [
    { value: '', label: '-- Select your area / اختر منطقتك --' },
    { value: 'Abu Dhabi City', label: 'Abu Dhabi City / مدينة أبوظبي' },
    {
        value: 'The Western Region (Al Dhafra)',
        label: 'The Western Region (Al Dhafra) / المنطقة الغربية – الظفرة',
    },
    { value: 'Al Quaa', label: 'Al Quaa / القوع' },
    { value: 'Al Waqn', label: 'Al Waqn / الوقن' },
    { value: 'Al Dhahira', label: 'Al Dhahira / الظاهرة' },
    { value: 'Bukriya', label: 'Bukriya / بوكرية' },
    { value: 'Al Saad', label: 'Al Saad / الساعد' },
    { value: 'Al Khazna', label: 'Al Khazna / الخزنة' },
    { value: 'Al Rimah', label: 'Al Rimah / الرماح' },
    { value: 'Al Khatim', label: 'Al Khatim / الختم' },
    { value: 'Nahl', label: 'Nahl / ناهل' },
    { value: 'Sweihan', label: 'Sweihan / سويحان' },
    { value: 'Al Shawib', label: 'Al Shawib / الشويب' },
];

function AbuDhabiAreaSelector() {
    // useLocalizationCountry does NOT require protected customer data permissions
    const country = useLocalizationCountry();
    const cartLines = useCartLines();
    const isEditor = useExtensionEditor();
    const applyAttributeChange = useApplyAttributeChange();
    const applyCartLinesChange = useApplyCartLinesChange();

    const [selectedArea, setSelectedArea] = useState('');

    // Check if shopper is in UAE — no special permissions needed
    const countryCode = country?.isoCode ?? '';
    const isUAE = countryCode === 'AE';

    // Block checkout progress until an area is selected (for UAE customers)
    useBuyerJourneyIntercept(({ canBlockProgress }) => {
        if (canBlockProgress && isUAE && !selectedArea && !isEditor) {
            return {
                behavior: 'block',
                reason: 'Area selection required',
                errors: [
                    {
                        message:
                            'Please select your area in Abu Dhabi to continue.',
                    },
                ],
            };
        }
        return { behavior: 'allow' };
    });

    async function handleAreaChange(event) {
        const value = event.currentTarget.value;
        setSelectedArea(value);

        // Write cart attribute so the delivery customisation function can read it
        await applyAttributeChange({
            type: 'updateAttribute',
            key: '_abu_dhabi_area',
            value,
        });

        // Touch a cart line attribute to force delivery rate re-evaluation
        if (cartLines.length > 0) {
            await applyCartLinesChange({
                type: 'updateCartLine',
                id: cartLines[0].id,
                attributes: [
                    { key: '_area_refresh', value: Date.now().toString() },
                ],
            });
        }
    }

    // Show for UAE customers or always in the Checkout Editor for configuration
    if (!isUAE && !isEditor) return null;

    return (
        <s-stack gap="base">
            <s-banner tone="info">
                <s-text>
                    Please select your area in Abu Dhabi to see relevant
                    shipping options.
                </s-text>
            </s-banner>
            <s-select
                label="Select your area / اختر منطقتك"
                value={selectedArea}
                onChange={handleAreaChange}
            >
                {ABU_DHABI_AREAS.map((area) => (
                    <s-option key={area.value} value={area.value}>
                        {area.label}
                    </s-option>
                ))}
            </s-select>
            {selectedArea && (
                <s-text type="small">
                    {selectedArea === 'Abu Dhabi City'
                        ? 'Shipping: 30 AED'
                        : 'Remote Shipping: 40 AED'}
                </s-text>
            )}
        </s-stack>
    );
}

export default async () => {
    render(<AbuDhabiAreaSelector />, document.body);
};