
# NEIP Data Methodology and Limitations

## 1. Data Classification

The current NEIP demonstration dataset contains synthetic illustrative data.

It is not official Nigerian government energy statistics.

## 2. Geographic Coverage

The platform represents:
- 36 Nigerian states
- Federal Capital Territory (FCT)
- 37 geographic entries in total

## 3. Energy Indicators

The demonstration platform covers:

- Electricity access (%)
- Grid supply reliability (%)
- Clean cooking access (%)
- Energy infrastructure projects

## 4. Data Processing

Uploaded CSV datasets undergo:
- File type validation
- File size validation
- Required-column validation
- Numeric value validation
- Reporting-year validation
- Row acceptance and rejection tracking
- Database upsert processing

## 5. Data Quality

The platform provides completeness and validation indicators to help administrators assess dataset quality.

A high completeness score does not independently establish the accuracy of the underlying data.

## 6. Limitations

- Synthetic values cannot represent actual household or state-level conditions.
- Demonstration records should not be used for investment or policy decisions.
- The current prototype does not establish official data partnerships.
- Geographic visualisations depend on the quality of the boundary dataset.
- Future versions require verified historical and current energy-sector datasets.

## 7. Future Data Sources

Potential sources for future integration include:

- National Bureau of Statistics (NBS)
- Nigerian Electricity Regulatory Commission (NERC)
- Rural Electrification Agency (REA)
- World Bank
- International Energy Agency (IEA)

All future integrations should include source attribution, reporting dates, and validation procedures.
