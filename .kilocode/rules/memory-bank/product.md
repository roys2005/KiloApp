# Product Context: DealFlow Rental Analyzer

## Why This Exists

Real estate investors need quick, accurate analysis of rental properties to make informed investment decisions. Traditional spreadsheet analysis is slow and error-prone. DealFlow provides instant, interactive deal analysis with real-time financial calculations.

## Problems It Solves

1. **Speed**: Instant property analysis vs. manual spreadsheet calculations
2. **Accuracy**: Standardized financial formulas (mortgage, cash flow, cap rate, CoC ROI)
3. **Comparison**: Portfolio view allows comparing multiple deals side-by-side
4. **Accessibility**: Clean UI makes complex financial analysis approachable

## How It Should Work (User Flow)

1. User lands on Search view with hero section and property grid
2. User searches/browses properties and clicks "Analyze Deal"
3. Calculator view opens with pre-filled purchase price and default assumptions
4. User adjusts investment parameters (down payment, interest rate, rent, etc.)
5. Results dashboard updates in real-time showing monthly mortgage, cash flow, cap rate, and CoC ROI
6. User saves the deal for later comparison
7. Portfolio view shows all saved deals with key metrics in a table

## Key User Experience Goals

- **Instant Feedback**: Dashboard updates as user types in form fields
- **Professional Aesthetic**: Slate/emerald fintech theme, clean typography
- **Clear Metrics**: Each financial metric has its own card with icon and trend indicator
- **Simple Navigation**: Sidebar with Search, Calculator, and Portfolio links

## What This Application Provides

1. **Property Search**: Mock property cards with images, prices, and specs
2. **Deal Calculator**: Multi-step form with 8 financial inputs
3. **Results Dashboard**: 4 key metrics + expense breakdown + investment summary
4. **Portfolio Management**: Save, view, and delete analyzed deals

## Integration Points

- **Images**: Unsplash URLs for property photos
- **Icons**: lucide-react for all UI icons
- **Styling**: Tailwind CSS 4 utility classes
