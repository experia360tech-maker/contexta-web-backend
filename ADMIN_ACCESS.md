# Staff access in Contexta

Sign in at `/admin`. Select your name at the bottom of the sidebar to open **My profile**. Staff can change their own profile and password. Only admins can manage staff accounts, assign roles, change account status or customize permissions. Mobile accounts do not grant staff access.

## Default permissions

All active staff can read editorial content, including drafts, and see aggregate dashboard counts. The table describes the default actions for each role before custom permissions are applied.

| Action | Admin | Editor | Reviewer | Writer |
| --- | --- | --- | --- | --- |
| Create and submit drafts | Yes | Yes | No | Yes |
| Edit drafts | All | All | No | Own drafts only |
| Approve or return submissions | Yes | No | Yes | No |
| Publish approved articles and unpublish to draft | Yes | Yes | No | No |
| Create or edit News, Quizzes and Categories | Yes | Yes | No | No |
| Upload media | Yes | Yes | No | Yes |
| Edit or replace media | Yes | Yes | No | No |
| Delete content or media | Yes | No | No | No |
| View learner details, reports and exports | Yes | No | No | No |
| Manage staff or change mobile accounts | Yes | No | No | No |

## Change an individual account

1. Open **Management → Users → Manage staff** and select a staff account.
2. Choose a non-admin role. **Grant access** adds capabilities to that role. **Restrict access** removes capabilities. Leave both empty for the role defaults.
3. Save the account. Changing a role, grant, restriction or account status signs the staff member out on every device and invalidates outstanding password reset links. They must sign in again to use their updated access.

A restriction wins if the same permission appears in both lists. Some permissions overlap. For example, an editor who can edit any draft can also edit their own drafts. To prevent all draft edits, restrict both editing permissions. Review existing overrides when changing roles. Admins always have full access.

| Example | Setting | Effect |
| --- | --- | --- |
| Let one writer review submissions | Grant **Approve or return submitted articles** | They can decide on submitted work without editing another author's text. |
| Prevent an editor from publishing | Restrict **Publish approved articles and unpublish to draft** | Draft editing stays available. Restrict **Create and edit live news, quizzes and categories** separately if needed. |
| Give a staff member access to reports | Grant **View learner data, reports and bookmark exports** | Enables Exam Mode, Daily Challenge, individual learner data, activity and bookmark CSV exports. This includes personal data. |

## Lock or reactivate a staff account

1. Open **Management → Users → Manage staff** and choose the staff member.
2. Set **Account Status** to **Locked** and save. The next authenticated request from an open tab will lose staff access. A locked member cannot sign in, refresh a session or complete a password reset.
3. To restore access, set **Account Status** to **Active** and save. The member must sign in again or request a new reset link. Old sessions stay revoked.

Manual locks remain until an administrator changes the status. Payload’s temporary lock after failed sign-in attempts is separate. Clearing a temporary lock does not reactivate a manually locked account.

An admin can edit their own name and password. Another active admin must change their role or status, or delete their account. The same protection applies to bulk deletion. Keep another active admin available before transferring administrative responsibility.

## Review an article

Knapps, Current Affairs, Story Timelines and 360° Views use the same workflow.

Use the filters above each list to find **Drafts**, **Needs review**, **Returned**, **Approved** and **Published** articles. Returned articles also appear under Drafts.

1. **Submit.** A writer or editor saves a draft, changes its status to In Review and saves again. Content is read-only during review. An admin can assign ownership on older drafts without an author.
2. **Decide.** In Needs review, open the review action and select Approved or Returned for changes. Add reviewer feedback when returning work. Save to record the reviewer, time and decision. The writer sees feedback while revising the returned draft. Resubmitting clears the previous decision and feedback.
3. **Publish.** Open the Approved queue. An editor or admin changes the status to Published and saves. Approval alone leaves the article private. Staff cannot skip approval, even with the admin role. Someone who holds both permissions can review and publish in separate saves.
4. **Revise.** To change an approved article, move it to Draft first. Moving a published article to Draft **immediately removes it from public feeds**. The previous approval is cleared. Edit, resubmit and approve the new text before publishing again.

Clicking a Knapp title opens a preview. Use the row action for editing or reviewing. Read-only records have no save action. Article bulk editing is limited to admins. News, Quizzes and Categories have no draft stage, so changes are live immediately.

## Verify changes

Run `node --import tsx --test tests/rbac.test.mjs` for role, field and registered collection checks. For browser verification, use disposable accounts and an isolated database.

- Check that a writer sees creation shortcuts, can edit their own draft and cannot publish or edit another writer's draft.
- Submit the draft and confirm a reviewer can return it without changing the text. Resubmit, approve as a reviewer and publish as an editor. Confirm an unapproved submission cannot be published.
- Check **My profile** for each role. Confirm non-admins cannot manage other staff or change their own role.
- Grant and then revoke report access. Check both the sidebar and the direct report URLs after each change.
- Sign in on two devices and lock the disposable account. Verify that both sessions lose access and a fresh sign-in fails. Reactivate it and confirm only a new sign-in works. Repeat after changing a role or grant.
