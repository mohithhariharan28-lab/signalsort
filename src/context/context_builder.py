from typing import Dict, List, Any, Optional

class ContextBuilder:
    def __init__(self, datasets: Dict[str, List[Dict[str, Any]]]):
        self.users = {u.get("user_id"): u for u in datasets.get("users", [])}
        self.groups = {g.get("group_id"): g for g in datasets.get("groups", [])}
        self.business_accounts = {b.get("business_id"): b for b in datasets.get("business_accounts", [])}
        self.user_business_history = datasets.get("user_business_history", [])
        self.group_members = datasets.get("group_members", [])

    def build_message_context(self, message: Dict[str, Any]) -> Dict[str, Any]:
        receiver_id = message.get("receiver_id")
        sender_id = message.get("sender_id")
        group_id = message.get("group_id")

        # Receiver profile
        receiver_profile = self.users.get(receiver_id, {
            "name": "Receiver",
            "quiet_hours_active": "false",
            "quiet_hours_start": "22:00",
            "quiet_hours_end": "07:00"
        })

        # Sender profile (User or Business)
        sender_info = self.users.get(sender_id)
        business_info = self.business_accounts.get(sender_id)

        # Group profile
        group_info = self.groups.get(group_id) if group_id else None

        # Relationship / Business history
        rel_history = {}
        if business_info:
            for item in self.user_business_history:
                if item.get("user_id") == receiver_id and item.get("business_id") == sender_id:
                    rel_history = item
                    break

        context = {
            "message": message,
            "receiver": {
                "user_id": receiver_id,
                "name": receiver_profile.get("name"),
                "quiet_hours_active": str(receiver_profile.get("quiet_hours_active")).lower() == "true",
                "quiet_hours_range": f"{receiver_profile.get('quiet_hours_start')}-{receiver_profile.get('quiet_hours_end')}"
            },
            "sender": {
                "sender_id": sender_id,
                "name": sender_info.get("name") if sender_info else (business_info.get("name") if business_info else sender_id),
                "is_contact": sender_info is not None,
                "is_business": business_info is not None
            },
            "business": {
                "business_id": sender_id,
                "name": business_info.get("name"),
                "verificationStatus": business_info.get("verification_status", "unverified"),
                "reportCountTotal": int(business_info.get("report_count_total", 0))
            } if business_info else None,
            "group": {
                "group_id": group_id,
                "name": group_info.get("name"),
                "isMutedByReceiver": str(group_info.get("is_muted_by_receiver")).lower() == "true"
            } if group_info else None,
            "business_relationship": {
                "opt_in": str(rel_history.get("opt_in")).lower() == "true",
                "past_orders_count": int(rel_history.get("past_orders_count", 0)),
                "past_reports": int(rel_history.get("past_reports", 0))
            } if rel_history else None
        }

        return context
