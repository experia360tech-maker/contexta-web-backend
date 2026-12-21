# How to add English, Marathi and Gujarati news to the mobile app

The backend already collects news from publishers in all three languages. The mobile app only needs to request and display the language the reader chooses.

## 1. Add a language dropdown

Place the dropdown at the top of the News screen. Show English the first time someone opens the screen. Save their choice on the device and use it the next time they open the app.

| Show in the dropdown | Language code to send |
| --- | --- |
| English | en |
| मराठी (Marathi) | mr |
| ગુજરાતી (Gujarati) | gu |

## 2. Load the selected news

Use the existing mobile news endpoint /api/mobile/news. Send the selected code in the language parameter. No login is required.

- Start at page 1 and request 20 articles at a time. The newest articles come first.
- When the reader changes languages, clear the old list and start again at page 1. Ignore any late results from the previous language.
- Keep the selected language when the reader changes categories, refreshes the list or scrolls for more news.
- If no stories are available, show “No news available in this language yet.” Keep the dropdown visible.
- If loading fails, show a Retry button.

## 3. Show each article

Show the headline, publisher, date, summary and image when available. Check that Marathi and Gujarati letters display correctly. When the reader taps “Read full article”, open the publisher’s link.

## 4. Test before release

- Open the app for the first time and check that English news appears.
- Switch to Marathi, then Gujarati. Check that only stories in the selected language appear.
- Refresh and scroll down. Check that the language stays the same.
- Close and reopen the app. Check that it remembers the last choice.

This dropdown changes the News feed only. It leaves the app menus, search results, quizzes and other sections unchanged.
