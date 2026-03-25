// @ts-check

/**
 * Delivery Customization Function
 * Hides the inapplicable Abu Dhabi shipping rate
 * based on the customer's selected area.
 *
 * Logic:
 *   - If area = "Abu Dhabi City" --> hide "Abu Dhabi Remote Areas"
 *   - If area = anything else     --> hide "Abu Dhabi City"
 *   - If no area selected          --> show both (fallback)
 */

export function run(input: any) {
    // Get the selected area from cart attributes
    const selectedArea = input?.cart?.attribute?.value || "";

    // If no area selected, don't hide anything
    if (!selectedArea) {
        return { operations: [] };
    }

    const operations = [];

    // Loop through all delivery groups and options
    for (const group of input.cart.deliveryGroups) {
        for (const option of group.deliveryOptions) {
            const title = option.title.toLowerCase();

            if (selectedArea === "Abu Dhabi City") {
                // Customer is in the city -- hide remote rate
                if (title.includes("remote")) {
                    operations.push({
                        hide: {
                            deliveryOptionHandle: option.handle,
                        },
                    });
                }
            } else {
                // Customer is in a remote area -- hide city rate
                if (
                    title.includes("abu dhabi city") &&
                    !title.includes("remote")
                ) {
                    operations.push({
                        hide: {
                            deliveryOptionHandle: option.handle,
                        },
                    });
                }
            }
        }
    }

    return { operations };
}
