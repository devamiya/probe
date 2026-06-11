Step 1: Target Server Verification
Check Port: I verify if the application dev server is already running (e.g. checking if http://localhost:5173 is active).
Launch Server: If the server is offline, I launch it in the background using run_command (e.g. npm run dev) and wait for the port to become responsive.
Step 2: Establish Browser Session
Check Targets: Query active targets using list_pages to see if there is an open browser window.
Launch Page: If none exists, I call new_page to launch a clean, automated Chrome browser session.
Step 3: Navigation & Style Wait
Navigate: Call navigate_page to direct the browser to the application URL.
Wait for Load: Wait until the document load event fires, ensuring CSS stylesheets, scripts, and fonts are completely loaded to avoid capturing unstyled content.
Step 4: UI Interaction (If verifying user flows)
Simulate Clicks/Typing: Programmatically enter text into fields or click buttons (e.g., submitting forms, opening modals) to bring the page to the specific state that needs verification.
Wait for Transitions: Introduce brief pauses to allow layout transitions and micro-animations to settle.
Step 5: Visual Capture & Auditing
Capture Screenshot: Take a viewport or full-page screenshot of the final UI state.
Analyze Layout: Read the captured image to inspect details like text alignment, color contrast, and spacing, ensuring they match our modern visual aesthetics.
Step 6: Session Termination & Documentation
Close Target: Call close_page or disconnect from the browser.
Write Walkthrough: Save the verification screenshot inside the walkthrough.md report to document that the visual layout was tested and passed successfully.