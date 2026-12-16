"""Helpers for manually publishing quizzes from the admin interface."""

from . import config, telegram
from .leaderboard import next_reset, now


def publish_quiz(db, quiz: dict) -> dict:
    """Mark a quiz live and notify its channel or all registered players."""
    notified, error = False, None
    attempted = sent = 0
    errors = []
    posted = now()
    channel = db.channels.find_one({"_id": quiz.get("channel_id")}) if quiz.get("channel_id") else None
    is_global = not quiz.get("channel_id")
    posting_configured = bool(config.bot_token() and config.mini_app_link()) and (
        bool(channel) if quiz.get("channel_id") else True
    )
    if posting_configured:
        try:
            total = sum(q["points"] for q in quiz["questions"])
            n = len(quiz["questions"])
            title = quiz.get("title", "").strip()

            headline = "New Global Quiz Available" if is_global else "New Quiz Available"
            text = (
                f"<b>{headline}</b>\n\n"
                f"<b>Title:</b> {title}\n"
                f"<b>Total questions:</b> {n}\n"
                f"<b>Total points:</b> {total} pts\n"
                f"<b>Available until:</b> 23:59 {posted.astimezone(config.app_tz()).strftime('%Z')}\n\n"
                f"Hit the <b>Play Now</b> button below to start!\n\n"
                f"{telegram.watermark_html()}"
            )
            if channel:
                text = text.replace(
                    "<b>New Quiz Available</b>",
                    f"<b>New Quiz Available · {channel['title']}</b>",
                )
            button_label = "Play now"
            kwargs = {
                "caption": text,
                "button_text": button_label,
                "url": telegram.quiz_link(quiz["_id"]),
                "image_url": config.quiz_notification_image_url(),
            }
            if channel:
                attempted = 1
                msg = telegram.send_quiz_notification(**kwargs, chat_id=str(channel["_id"]))
                notified = True
                sent = 1
                db.quizzes.update_one({"_id": quiz["_id"]}, {"$set": {"channel_message_id": msg["message_id"]}})
            else:
                kwargs["prefer_direct_image"] = True
                recipients = [
                    recipient["_id"]
                    for recipient in db.users.find({}, {"_id": 1})
                    if isinstance(recipient.get("_id"), int)
                ]
                attempted = len(recipients)
                for recipient_id in recipients:
                    try:
                        telegram.send_quiz_notification(**kwargs, chat_id=str(recipient_id))
                        sent += 1
                    except Exception as e:
                        if len(errors) < 5:
                            errors.append({"user_id": recipient_id, "error": str(e)[:240]})
                notified = sent > 0
                if attempted == 0:
                    error = "No registered users are available to notify."
                elif sent < attempted:
                    error = f"Notified {sent} of {attempted} users; {attempted - sent} deliveries failed."
        except Exception as e:  # keep the quiz live even if the post fails
            error = str(e)
    else:
        error = (
            "Bot token, connected channel or MINI_APP_LINK is not set, so no channel post was made."
            if quiz.get("channel_id")
            else "BOT_TOKEN and MINI_APP_LINK must be set before sending quiz notifications."
        )
    expires_at = next_reset(posted)
    db.quizzes.update_one(
        {"_id": quiz["_id"]},
        {
            "$set": {
                "status": "live",
                "posted_at": posted,
                "expires_at": expires_at,
                "notified": notified,
                "notify_error": error,
                "notify_attempted": attempted,
                "notify_sent": sent,
                "notify_failed": attempted - sent,
            }
        },
    )
    return {
        "notified": notified,
        "error": error,
        "attempted": attempted,
        "sent": sent,
        "failed": attempted - sent,
        "errors": errors,
    }
