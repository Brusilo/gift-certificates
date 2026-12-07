# Checkout UI assets

These assets reproduce the public Tutu checkout UI shown in the supplied reference. No customer data, checkout state, tracking scripts, payment code, discounts or booking-specific assets are included.

## Sources

- `logo-tutu.svg`: Tutu logo paths from the supplied saved confirmation page, rendered in the checkout brand color `#7028EB`.
- `wallet.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/checkout-assets@0.0.46/payment-methods/left-top-88/tutu-wallet-light.svg
- `sbp.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/kite-assets@0.5.7/logos/light/square/sbp.svg
- `sbp-payment.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/checkout-assets@0.0.10/payment-methods/left-top-88/sbp-light.svg
- `bank-card.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/checkout-assets@0.0.10/payment-methods/left-top-88/card-light.svg
- `alfa.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/checkout-assets@0.0.19/payment-methods/left-top-88/alfa-pay-light.svg
- `digital-ruble.svg`: https://cdn1.tu-tu.ru/lib-assets/@tutu/checkout-assets@0.0.36/payment-methods/left-top-88/digital-ruble-light.svg
- `account.svg`, `bonus.svg`: original `person-circle_filled` and `tutupoints` glyph paths from https://cdn1.tu-tu.ru/lib-assets/@tutu/order-icons@1.10.6/TutuMIcons.ttf?t=1789733416118 (selectors listed in the matching `icons.css`).

Wallet, bank card, Alfa and digital ruble retain the original path geometry, with compact viewboxes replacing the large placement canvas. They can be used as ordinary 28–32 px UI images; the wallet benefits from a 40 px width. SVGs contain no scripts, external references or embedded images.
