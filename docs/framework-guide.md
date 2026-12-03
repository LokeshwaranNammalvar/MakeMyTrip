# Framework guide

Page objects own locators and actions; specs own assertions and workflows. Add shared helpers and test data when needed. Prefer auto-waiting, stable locators and dynamic dates.

Current scope: guest homepage and Flights. HomePage handles optional login popup dismissal. Authentication is deferred; no saved session is loaded. Add other module folders when implementing them. Dependencies, reports and local credentials remain ignored.
