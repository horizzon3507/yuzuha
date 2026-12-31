# Fluxer HTTP operations

Source [Fluxer OpenAPI](https://fluxer.com/api/v1/openapi.json), SHA-256 `d625fde0c79c9873fcc39601bee1cd3e9b37fd22dc70d6fd0223e3f347a9ab62`.

The standalone `yuzuha/api/full` client has typed requests and validation for all 492 operations.
The bot client `yuzuha/api` supports 183 of the 492 operations.
Access describes the credential sent by the client. Gateway discovery uses bot authentication.
Public requests and webhook token requests omit bot authorization. Other operations may require personal sessions, OAuth or administrative privileges.

A related function can use a cache, combine operations or expose only a subset of parameters.
For example, `$voiceState` reads the Gateway tracker. A mapping does not imply identical HTTP traffic.
Native only indicates no mapped function, including operations that require secrets or manage the bot lifecycle.

## Operations without a script function

Of the 183 bot client operations, 164 have a related script function. The other 19 are grouped below.

- `logout_user`, `delete_guild`. Ending a session or deleting a guild requires explicit lifecycle control by the operator.
- `request_presigned_message_attachment_uploads`, `abort_multipart_message_attachment_uploads`, `complete_multipart_message_attachment_uploads`. The adapter must retain control of signed URLs and multipart upload state.
- `bulk_delete_my_messages_in_channel`, `purge_personal_notes_messages`. Deleting all history or notes lacks the 100-message limit of `$bulkDeleteMyMessages`.
- `get_gift_code`, `get_webhook_with_token`. These lookups use redeemable codes or tokens in the path. For webhook metadata use `$webhookInfo` with bot authentication.
- `get_client_geolocation`, `list_private_channels`, `pin_direct_message_channel`, `unpin_direct_message_channel`. Host location, private conversation lists and account preferences fall outside the scope of a command.
- `create_voice_fluxer_voice_outcome_report`, `create_voice_fluxer_voice_server_check`. These operations depend on the voice client's connection state and telemetry.
- `execute_github_webhook`, `execute_instatus_webhook`, `execute_libredesk_webhook`, `execute_slack_webhook`. Script adapters for third-party payloads and their integration tokens are still missing.

## Inventory

| Operation | HTTP | Access | OpenAPI | Related script |
|---|---|---|---|---|
| `get_well_known_fluxer` | `GET /.well-known/fluxer` | public | no declared scheme | `$instanceInfo` |
| `get_current_user_applications` | `GET /applications/@me` | bot | botToken | `$applicationInfo` |
| `refresh_attachment_urls` | `POST /attachments/refresh-urls` | bot | botToken, sessionToken | `$refreshAttachmentUrls` |
| `revoke_admin_access` | `POST /auth/admin-access/revoke` | outside bot client | sessionToken | — |
| `authorize_ip_address` | `POST /auth/authorize-ip` | outside bot client | no declared scheme | — |
| `send_email_code` | `POST /auth/email-code/send` | outside bot client | no declared scheme | — |
| `verify_email_code` | `POST /auth/email-code/verify` | outside bot client | no declared scheme | — |
| `revert_email_change` | `POST /auth/email-revert` | outside bot client | no declared scheme | — |
| `forgot_password` | `POST /auth/forgot` | outside bot client | no declared scheme | — |
| `complete_handoff` | `POST /auth/handoff/complete` | outside bot client | no declared scheme | — |
| `initiate_handoff` | `POST /auth/handoff/initiate` | outside bot client | no declared scheme | — |
| `cancel_handoff` | `DELETE /auth/handoff/{code}` | outside bot client | no declared scheme | — |
| `deny_handoff` | `POST /auth/handoff/{code}/deny` | outside bot client | no declared scheme | — |
| `get_handoff_info` | `GET /auth/handoff/{code}/info` | outside bot client | no declared scheme | — |
| `get_handoff_status` | `GET /auth/handoff/{code}/status` | outside bot client | no declared scheme | — |
| `get_handoff_status_with_secret` | `POST /auth/handoff/{code}/status` | outside bot client | no declared scheme | — |
| `identify_account` | `POST /auth/identify` | outside bot client | no declared scheme | — |
| `poll_ip_authorization` | `GET /auth/ip-authorization/poll` | outside bot client | no declared scheme | — |
| `resend_ip_authorization` | `POST /auth/ip-authorization/resend` | outside bot client | no declared scheme | — |
| `login_user` | `POST /auth/login` | outside bot client | no declared scheme | — |
| `login_with_totp` | `POST /auth/login/mfa/totp` | outside bot client | no declared scheme | — |
| `login_with_webauthn_mfa` | `POST /auth/login/mfa/webauthn` | outside bot client | no declared scheme | — |
| `get_webauthn_mfa_options` | `POST /auth/login/mfa/webauthn/authentication-options` | outside bot client | no declared scheme | — |
| `logout_user` | `POST /auth/logout` | bot | botToken, sessionToken | native only |
| `create_origin_handoff` | `POST /auth/origin-handoff` | outside bot client | sessionToken | — |
| `redeem_origin_handoff` | `POST /auth/origin-handoff/redeem` | outside bot client | no declared scheme | — |
| `start_passkey_bridge_login` | `POST /auth/passkey-bridge` | outside bot client | no declared scheme | — |
| `cancel_passkey_bridge` | `POST /auth/passkey-bridge/{ceremony_id}/cancel` | outside bot client | no declared scheme | — |
| `complete_passkey_bridge` | `POST /auth/passkey-bridge/{ceremony_id}/complete` | outside bot client | no declared scheme | — |
| `get_passkey_bridge_options` | `POST /auth/passkey-bridge/{ceremony_id}/options` | outside bot client | no declared scheme | — |
| `redeem_passkey_bridge_login` | `POST /auth/passkey-bridge/{ceremony_id}/redeem` | outside bot client | no declared scheme | — |
| `recover_account` | `POST /auth/recover` | outside bot client | no declared scheme | — |
| `register_account` | `POST /auth/register` | outside bot client | no declared scheme | — |
| `create_account_handoff` | `POST /auth/register/handoff` | outside bot client | no declared scheme | — |
| `get_account_handoff_challenge` | `GET /auth/register/handoff/challenge` | outside bot client | no declared scheme | — |
| `redeem_account_handoff` | `POST /auth/register/handoff/redeem` | outside bot client | no declared scheme | — |
| `reset_password` | `POST /auth/reset` | outside bot client | no declared scheme | — |
| `validate_reset_password_token` | `GET /auth/reset/{token}` | outside bot client | no declared scheme | — |
| `list_auth_sessions` | `GET /auth/sessions` | outside bot client | sessionToken | — |
| `logout_all_sessions` | `POST /auth/sessions/logout` | outside bot client | sessionToken | — |
| `redeem_sign_in_link` | `POST /auth/sign-in-link` | outside bot client | no declared scheme | — |
| `complete_sso` | `POST /auth/sso/complete` | outside bot client | no declared scheme | — |
| `start_sso` | `POST /auth/sso/start` | outside bot client | no declared scheme | — |
| `get_sso_status` | `GET /auth/sso/status` | outside bot client | no declared scheme | — |
| `get_username_availability` | `GET /auth/username-availability` | outside bot client | no declared scheme | — |
| `get_username_suggestions` | `POST /auth/username-suggestions` | outside bot client | no declared scheme | — |
| `verify_email` | `POST /auth/verify` | outside bot client | no declared scheme | — |
| `resend_verification_email` | `POST /auth/verify/resend` | outside bot client | sessionToken | — |
| `authenticate_with_webauthn` | `POST /auth/webauthn/authenticate` | outside bot client | no declared scheme | — |
| `get_webauthn_authentication_options` | `POST /auth/webauthn/authentication-options` | outside bot client | no declared scheme | — |
| `bulk_list_channel_messages` | `POST /channels/messages/bulk` | outside bot client | sessionToken | — |
| `get_channel` | `GET /channels/{channel_id}` | bot | botToken, sessionToken | `$channel` |
| `update_channel` | `PATCH /channels/{channel_id}` | bot | botToken, sessionToken | `$editChannel` |
| `delete_channel` | `DELETE /channels/{channel_id}` | bot | botToken, sessionToken | `$deleteChannel` |
| `request_presigned_message_attachment_uploads` | `POST /channels/{channel_id}/attachments` | bot | botToken, sessionToken | native only |
| `abort_multipart_message_attachment_uploads` | `POST /channels/{channel_id}/attachments/abort` | bot | botToken, sessionToken | native only |
| `complete_multipart_message_attachment_uploads` | `POST /channels/{channel_id}/attachments/complete` | bot | botToken, sessionToken | native only |
| `get_call_eligibility` | `GET /channels/{channel_id}/call` | outside bot client | sessionToken | — |
| `update_call_region` | `PATCH /channels/{channel_id}/call` | outside bot client | sessionToken | — |
| `end_call` | `POST /channels/{channel_id}/call/end` | outside bot client | sessionToken | — |
| `ring_call_recipients` | `POST /channels/{channel_id}/call/ring` | outside bot client | sessionToken | — |
| `stop_ringing_call_recipients` | `POST /channels/{channel_id}/call/stop-ringing` | outside bot client | sessionToken | — |
| `send_custom_call_sound` | `POST /channels/{channel_id}/custom-call-sounds` | bot | botToken, sessionToken | `$entranceSound` |
| `get_channel_follower_stats` | `GET /channels/{channel_id}/follower-stats` | bot | botToken, sessionToken | `$announcementFollowerStats` |
| `follow_channel` | `POST /channels/{channel_id}/followers` | bot | botToken, sessionToken | `$followAnnouncement` |
| `create_channel_invite` | `POST /channels/{channel_id}/invites` | bot | botToken, sessionToken | `$createInvite` |
| `list_channel_invites` | `GET /channels/{channel_id}/invites` | bot | botToken, sessionToken | `$channelInvites` |
| `list_messages` | `GET /channels/{channel_id}/messages` | bot | botToken, sessionToken | `$messages` |
| `send_message` | `POST /channels/{channel_id}/messages` | bot | botToken, sessionToken | `$sendMessage` |
| `clear_channel_read_state` | `DELETE /channels/{channel_id}/messages/ack` | bot | botToken, sessionToken | `$clearReadState` |
| `bulk_delete_messages` | `POST /channels/{channel_id}/messages/bulk-delete` | bot | botToken, sessionToken | `$bulkDelete` |
| `bulk_delete_my_messages_in_channel` | `POST /channels/{channel_id}/messages/bulk-delete-mine` | bot | botToken, sessionToken | native only |
| `list_pinned_messages` | `GET /channels/{channel_id}/messages/pins` | bot | botToken, sessionToken | `$pinnedMessagesPage` |
| `purge_personal_notes_messages` | `POST /channels/{channel_id}/messages/purge` | bot | botToken, sessionToken | native only |
| `get_message` | `GET /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$fetchMessage` |
| `edit_message` | `PATCH /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$editMessage` |
| `delete_message` | `DELETE /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$deleteMessage` |
| `acknowledge_message` | `POST /channels/{channel_id}/messages/{message_id}/ack` | outside bot client | sessionToken | — |
| `delete_message_attachment` | `DELETE /channels/{channel_id}/messages/{message_id}/attachments/{attachment_id}` | bot | botToken, sessionToken | `$deleteAttachment` |
| `crosspost_message` | `POST /channels/{channel_id}/messages/{message_id}/crosspost` | bot | botToken, sessionToken | `$crosspost` |
| `get_message_crosspost_source` | `GET /channels/{channel_id}/messages/{message_id}/crosspost-source` | bot | botToken, sessionToken | `$crosspostSource` |
| `create_meme_from_message` | `POST /channels/{channel_id}/messages/{message_id}/memes` | outside bot client | sessionToken | — |
| `remove_all_reactions` | `DELETE /channels/{channel_id}/messages/{message_id}/reactions` | bot | botToken, sessionToken | `$clearReactions` |
| `list_reaction_users` | `GET /channels/{channel_id}/messages/{message_id}/reactions/{emoji}` | bot | botToken, sessionToken | `$reactionUsers` |
| `remove_all_reactions_for_emoji` | `DELETE /channels/{channel_id}/messages/{message_id}/reactions/{emoji}` | bot | botToken, sessionToken | `$clearReactions` |
| `add_reaction` | `PUT /channels/{channel_id}/messages/{message_id}/reactions/{emoji}/@me` | bot | botToken, sessionToken | `$react` |
| `remove_own_reaction` | `DELETE /channels/{channel_id}/messages/{message_id}/reactions/{emoji}/@me` | bot | botToken, sessionToken | `$removeReaction` |
| `list_reaction_users_v2` | `GET /channels/{channel_id}/messages/{message_id}/reactions/{emoji}/users` | bot | botToken, sessionToken | `$reactionUsersPage` |
| `remove_reaction` | `DELETE /channels/{channel_id}/messages/{message_id}/reactions/{emoji}/{target_id}` | bot | botToken, sessionToken | `$removeReaction` |
| `start_thread_from_message` | `POST /channels/{channel_id}/messages/{message_id}/threads` | bot | botToken, sessionToken | `$createThread` |
| `set_channel_permission_overwrite` | `PUT /channels/{channel_id}/permissions/{overwrite_id}` | bot | botToken, sessionToken | `$channelPerms` |
| `delete_channel_permission_overwrite` | `DELETE /channels/{channel_id}/permissions/{overwrite_id}` | bot | botToken, sessionToken | `$deleteChannelOverwrite` |
| `acknowledge_pins` | `POST /channels/{channel_id}/pins/ack` | bot | botToken, sessionToken | `$acknowledgePins` |
| `pin_message` | `PUT /channels/{channel_id}/pins/{message_id}` | bot | botToken, sessionToken | `$pin` |
| `unpin_message` | `DELETE /channels/{channel_id}/pins/{message_id}` | bot | botToken, sessionToken | `$unpin` |
| `set_poll_votes` | `PUT /channels/{channel_id}/polls/{message_id}/answers/@me` | outside bot client | sessionToken | — |
| `list_poll_answer_voters` | `GET /channels/{channel_id}/polls/{message_id}/answers/{answer_id}` | bot | botToken, sessionToken | `$pollVoters` |
| `end_poll` | `POST /channels/{channel_id}/polls/{message_id}/expire` | bot | botToken, sessionToken | `$endPoll` |
| `get_channel_post_data` | `POST /channels/{channel_id}/post-data` | bot | botToken, sessionToken | `$channelPostData` |
| `add_group_dm_recipient` | `PUT /channels/{channel_id}/recipients/{user_id}` | bot | botToken, sessionToken | `$addRecipient` |
| `remove_group_dm_recipient` | `DELETE /channels/{channel_id}/recipients/{user_id}` | bot | botToken, sessionToken | `$removeRecipient` |
| `list_rtc_regions` | `GET /channels/{channel_id}/rtc-regions` | outside bot client | sessionToken | — |
| `send_soundboard_sound` | `POST /channels/{channel_id}/send-soundboard-sound` | bot | botToken, sessionToken | `$soundSend` |
| `get_channel_slowmode_state` | `GET /channels/{channel_id}/slowmode` | bot | botToken, sessionToken | `$fetchSlowmode` |
| `create_forum_tag` | `POST /channels/{channel_id}/tags` | bot | botToken, sessionToken | `$createForumTag` |
| `update_forum_tag` | `PUT /channels/{channel_id}/tags/{tag_id}` | bot | botToken, sessionToken | `$editForumTag` |
| `delete_forum_tag` | `DELETE /channels/{channel_id}/tags/{tag_id}` | bot | botToken, sessionToken | `$deleteForumTag` |
| `list_thread_members` | `GET /channels/{channel_id}/thread-members` | bot | botToken | `$threadMembers` |
| `join_thread` | `PUT /channels/{channel_id}/thread-members/@me` | bot | botToken, sessionToken | `$joinThread` |
| `leave_thread` | `DELETE /channels/{channel_id}/thread-members/@me` | bot | botToken, sessionToken | `$leaveThread` |
| `update_thread_member_settings` | `PATCH /channels/{channel_id}/thread-members/@me/settings` | outside bot client | sessionToken | — |
| `get_thread_member` | `GET /channels/{channel_id}/thread-members/{user_id}` | bot | botToken | `$threadMember` |
| `add_thread_member` | `PUT /channels/{channel_id}/thread-members/{user_id}` | bot | botToken, sessionToken | `$addThreadMember` |
| `remove_thread_member` | `DELETE /channels/{channel_id}/thread-members/{user_id}` | bot | botToken, sessionToken | `$removeThreadMember` |
| `start_thread` | `POST /channels/{channel_id}/threads` | bot | botToken, sessionToken | `$createThread` |
| `list_private_archived_threads` | `GET /channels/{channel_id}/threads/archived/private` | bot | botToken, sessionToken | `$archivedThreads` |
| `list_public_archived_threads` | `GET /channels/{channel_id}/threads/archived/public` | bot | botToken, sessionToken | `$archivedThreads` |
| `search_threads` | `GET /channels/{channel_id}/threads/search` | bot | botToken, sessionToken | `$searchThreads` |
| `indicate_typing` | `POST /channels/{channel_id}/typing` | bot | botToken, sessionToken | `$sendTyping` |
| `list_joined_private_archived_threads` | `GET /channels/{channel_id}/users/@me/threads/archived/private` | bot | botToken, sessionToken | `$archivedThreads` |
| `list_channel_webhooks` | `GET /channels/{channel_id}/webhooks` | bot | botToken, sessionToken | `$webhooks` |
| `create_webhook` | `POST /channels/{channel_id}/webhooks` | bot | botToken, sessionToken | `$createWebhook` |
| `list_discovery_categories` | `GET /discovery/categories` | bot | botToken, sessionToken | `$discoveryCategories` |
| `search_discovery_guilds` | `GET /discovery/guilds` | bot | botToken, sessionToken | `$searchDiscoveryGuilds` |
| `get_discovery_channel_preview` | `GET /discovery/guilds/{guild_id}/channels/{channel_id}` | outside bot client | sessionToken | — |
| `join_discovery_guild` | `POST /discovery/guilds/{guild_id}/join` | outside bot client | sessionToken | — |
| `visit_discovery_guild` | `POST /discovery/guilds/{guild_id}/visit` | outside bot client | sessionToken | — |
| `cancel_donation_with_link` | `POST /donations/cancel` | outside bot client | no declared scheme | — |
| `create_donation_checkout` | `POST /donations/checkout` | outside bot client | no declared scheme | — |
| `manage_donation` | `GET /donations/manage` | outside bot client | no declared scheme | — |
| `redeem_donation_magic_link` | `POST /donations/manage` | outside bot client | no declared scheme | — |
| `request_donation_magic_link` | `POST /donations/request-link` | outside bot client | no declared scheme | — |
| `get_emoji_metadata` | `GET /emojis/{emoji_id}/metadata` | bot | botToken, sessionToken | `$emojiMetadata` |
| `get_emoji_source` | `GET /emojis/{emoji_id}/source` | bot | botToken, sessionToken | `$emojiSource` |
| `get_experiments` | `GET /experiments` | bot | sessionToken, botToken | `$experiments` |
| `get_gateway_bot` | `GET /gateway/bot` | bot | no declared scheme | `$gatewayInfo` |
| `get_featured_gifs` | `GET /gifs/featured` | outside bot client | sessionToken | — |
| `register_gifs_share` | `POST /gifs/register-share` | outside bot client | sessionToken | — |
| `search_gifs` | `GET /gifs/search` | outside bot client | sessionToken | — |
| `get_gifs_search_suggestions` | `GET /gifs/suggest` | outside bot client | sessionToken | — |
| `get_trending_gifs` | `GET /gifs/trending` | outside bot client | sessionToken | — |
| `get_gift_code` | `GET /gifts/{code}` | public | no declared scheme | native only |
| `redeem_gift_code` | `POST /gifts/{code}/redeem` | outside bot client | sessionToken | — |
| `create_guild` | `POST /guilds` | outside bot client | sessionToken | — |
| `get_guild` | `GET /guilds/{guild_id}` | bot | botToken, oauth2Token, sessionToken | `$guild` |
| `update_guild` | `PATCH /guilds/{guild_id}` | bot | botToken, sessionToken | `$editGuild` |
| `list_guild_audit_logs` | `GET /guilds/{guild_id}/audit-logs` | bot | botToken, sessionToken | `$auditLogs` |
| `list_guild_bans` | `GET /guilds/{guild_id}/bans` | bot | botToken, sessionToken | `$bans` |
| `get_guild_ban` | `GET /guilds/{guild_id}/bans/{user_id}` | bot | botToken, sessionToken | `$banInfo` |
| `ban_guild_member` | `PUT /guilds/{guild_id}/bans/{user_id}` | bot | botToken, sessionToken | `$ban` |
| `unban_guild_member` | `DELETE /guilds/{guild_id}/bans/{user_id}` | bot | botToken, sessionToken | `$unban` |
| `list_guild_channels` | `GET /guilds/{guild_id}/channels` | bot | botToken, sessionToken | `$channels` |
| `create_guild_channel` | `POST /guilds/{guild_id}/channels` | bot | botToken, sessionToken | `$createChannel` |
| `update_guild_channel_positions` | `PATCH /guilds/{guild_id}/channels` | bot | botToken, sessionToken | `$setChannelPositions` |
| `delete_guild` | `POST /guilds/{guild_id}/delete` | bot | botToken, sessionToken | native only |
| `apply_for_discovery` | `POST /guilds/{guild_id}/discovery` | bot | sessionToken, botToken | `$applyForDiscovery` |
| `edit_discovery_application` | `PATCH /guilds/{guild_id}/discovery` | bot | sessionToken, botToken | `$editDiscoveryApplication` |
| `withdraw_discovery_application` | `DELETE /guilds/{guild_id}/discovery` | bot | sessionToken, botToken | `$withdrawDiscoveryApplication` |
| `get_discovery_status` | `GET /guilds/{guild_id}/discovery` | bot | sessionToken, botToken | `$discoveryStatus` |
| `create_guild_emoji` | `POST /guilds/{guild_id}/emojis` | bot | botToken, sessionToken | `$createEmoji` |
| `list_guild_emojis` | `GET /guilds/{guild_id}/emojis` | bot | botToken, sessionToken | `$emojis` |
| `bulk_create_guild_emojis` | `POST /guilds/{guild_id}/emojis/bulk` | bot | botToken, sessionToken | `$createEmojisBulk` |
| `clone_guild_emoji` | `POST /guilds/{guild_id}/emojis/clone` | bot | botToken, sessionToken | `$cloneEmoji` |
| `update_guild_emoji` | `PATCH /guilds/{guild_id}/emojis/{emoji_id}` | bot | botToken, sessionToken | `$editEmoji` |
| `delete_guild_emoji` | `DELETE /guilds/{guild_id}/emojis/{emoji_id}` | bot | botToken, sessionToken | `$deleteEmoji` |
| `list_guild_invites` | `GET /guilds/{guild_id}/invites` | bot | botToken, sessionToken | `$invites` |
| `list_guild_members` | `GET /guilds/{guild_id}/members` | bot | botToken, sessionToken | `$members` |
| `search_guild_members` | `POST /guilds/{guild_id}/members-search` | bot | botToken, sessionToken | `$searchMembers` |
| `get_current_guild_member` | `GET /guilds/{guild_id}/members/@me` | bot | botToken, sessionToken | `$guildMe` |
| `update_current_guild_member` | `PATCH /guilds/{guild_id}/members/@me` | bot | botToken, sessionToken | `$botNickname` |
| `add_current_guild_member_role` | `PUT /guilds/{guild_id}/members/@me/roles/{role_id}` | bot | botToken, sessionToken | `$botRole` |
| `remove_current_guild_member_role` | `DELETE /guilds/{guild_id}/members/@me/roles/{role_id}` | bot | botToken, sessionToken | `$botRole` |
| `get_guild_member` | `GET /guilds/{guild_id}/members/{user_id}` | bot | botToken, sessionToken | `$member` |
| `update_guild_member` | `PATCH /guilds/{guild_id}/members/{user_id}` | bot | botToken, sessionToken | `$editMember` |
| `remove_guild_member` | `DELETE /guilds/{guild_id}/members/{user_id}` | bot | botToken, sessionToken | `$kick` |
| `add_guild_member_role` | `PUT /guilds/{guild_id}/members/{user_id}/roles/{role_id}` | bot | botToken, sessionToken | `$addRole` |
| `remove_guild_member_role` | `DELETE /guilds/{guild_id}/members/{user_id}/roles/{role_id}` | bot | botToken, sessionToken | `$removeRole` |
| `list_guild_roles` | `GET /guilds/{guild_id}/roles` | bot | botToken, oauth2Token, sessionToken | `$roles` |
| `create_guild_role` | `POST /guilds/{guild_id}/roles` | bot | botToken, sessionToken | `$createRole` |
| `update_guild_role_positions` | `PATCH /guilds/{guild_id}/roles` | bot | botToken, sessionToken | `$setRolePositions` |
| `update_role_hoist_positions` | `PATCH /guilds/{guild_id}/roles/hoist-positions` | bot | botToken, sessionToken | `$setRoleHoistPositions` |
| `reset_role_hoist_positions` | `DELETE /guilds/{guild_id}/roles/hoist-positions` | bot | botToken, sessionToken | `$resetRoleHoistPositions` |
| `get_guild_role_member_counts` | `GET /guilds/{guild_id}/roles/member-counts` | bot | botToken, sessionToken | `$roleMemberCounts` |
| `update_guild_role` | `PATCH /guilds/{guild_id}/roles/{role_id}` | bot | botToken, sessionToken | `$editRole` |
| `delete_guild_role` | `DELETE /guilds/{guild_id}/roles/{role_id}` | bot | botToken, sessionToken | `$deleteRole` |
| `update_guild_self_assignable_roles` | `PUT /guilds/{guild_id}/self-assignable-roles` | bot | botToken, sessionToken | `$replaceSelfAssignableRoles` |
| `list_guild_soundboard_sounds` | `GET /guilds/{guild_id}/soundboard-sounds` | bot | botToken, sessionToken | `$soundboard` |
| `create_guild_soundboard_sound` | `POST /guilds/{guild_id}/soundboard-sounds` | bot | botToken, sessionToken | `$soundCreate` |
| `get_guild_soundboard_sound` | `GET /guilds/{guild_id}/soundboard-sounds/{sound_id}` | bot | botToken, sessionToken | `$soundInfo` |
| `update_guild_soundboard_sound` | `PATCH /guilds/{guild_id}/soundboard-sounds/{sound_id}` | bot | botToken, sessionToken | `$soundEdit` |
| `delete_guild_soundboard_sound` | `DELETE /guilds/{guild_id}/soundboard-sounds/{sound_id}` | bot | botToken, sessionToken | `$soundDelete` |
| `create_guild_sticker` | `POST /guilds/{guild_id}/stickers` | bot | botToken, sessionToken | `$createSticker` |
| `list_guild_stickers` | `GET /guilds/{guild_id}/stickers` | bot | botToken, sessionToken | `$stickers` |
| `bulk_create_guild_stickers` | `POST /guilds/{guild_id}/stickers/bulk` | bot | botToken, sessionToken | `$createStickersBulk` |
| `clone_guild_sticker` | `POST /guilds/{guild_id}/stickers/clone` | bot | botToken, sessionToken | `$cloneSticker` |
| `update_guild_sticker` | `PATCH /guilds/{guild_id}/stickers/{sticker_id}` | bot | botToken, sessionToken | `$editSticker` |
| `delete_guild_sticker` | `DELETE /guilds/{guild_id}/stickers/{sticker_id}` | bot | botToken, sessionToken | `$deleteSticker` |
| `list_guild_active_threads` | `GET /guilds/{guild_id}/threads/active` | bot | botToken | `$activeThreads` |
| `transfer_guild_ownership` | `POST /guilds/{guild_id}/transfer-ownership` | bot | botToken, sessionToken | `$transferOwnership` |
| `get_guild_vanity_url` | `GET /guilds/{guild_id}/vanity-url` | bot | botToken, sessionToken | `$vanity` |
| `update_guild_vanity_url` | `PATCH /guilds/{guild_id}/vanity-url` | bot | botToken, sessionToken | `$setVanity` |
| `get_current_user_voice_state` | `GET /guilds/{guild_id}/voice-states/@me` | bot | botToken, sessionToken | `$voiceState` |
| `update_current_user_voice_state` | `PATCH /guilds/{guild_id}/voice-states/@me` | bot | botToken, sessionToken | `$stageRequest` |
| `get_user_voice_state` | `GET /guilds/{guild_id}/voice-states/{user_id}` | bot | botToken, sessionToken | `$voiceState` |
| `update_user_voice_state` | `PATCH /guilds/{guild_id}/voice-states/{user_id}` | bot | botToken, sessionToken | `$stageSpeaker` |
| `list_guild_webhooks` | `GET /guilds/{guild_id}/webhooks` | bot | botToken, sessionToken | `$guildWebhooks` |
| `download_data_harvest_archive` | `GET /harvest-downloads/{harvest_id}` | outside bot client | no declared scheme | — |
| `list_instance_badges` | `GET /instance/badges` | public | no declared scheme | `$instanceBadges` |
| `set_instance_account_identity` | `PUT /instance/setup/account-identity` | outside bot client | no declared scheme | — |
| `check_instance_setup_token` | `POST /instance/setup/token-checks` | outside bot client | no declared scheme | — |
| `get_invite` | `GET /invites/{invite_code}` | public | no declared scheme | `$inviteInfo` |
| `accept_invite` | `POST /invites/{invite_code}` | outside bot client | sessionToken | — |
| `delete_invite` | `DELETE /invites/{invite_code}` | bot | botToken, sessionToken | `$deleteInvite` |
| `visit_invite_guild` | `POST /invites/{invite_code}/visit` | outside bot client | sessionToken | — |
| `get_client_geolocation` | `GET /ip` | public | no declared scheme | native only |
| `get_featured_klipy` | `GET /klipy/featured` | outside bot client | sessionToken | — |
| `register_klipy_share` | `POST /klipy/register-share` | outside bot client | sessionToken | — |
| `search_klipy` | `GET /klipy/search` | outside bot client | sessionToken | — |
| `get_klipy_search_suggestions` | `GET /klipy/suggest` | outside bot client | sessionToken | — |
| `get_trending_klipy` | `GET /klipy/trending-gifs` | outside bot client | sessionToken | — |
| `get_current_user_oauth2` | `GET /oauth2/@me` | outside bot client | oauth2Token | — |
| `list_user_oauth2_authorizations` | `GET /oauth2/@me/authorizations` | outside bot client | sessionToken | — |
| `bulk_delete_user_oauth2_authorizations` | `POST /oauth2/@me/authorizations/revoke` | outside bot client | sessionToken | — |
| `delete_user_oauth2_authorization` | `DELETE /oauth2/@me/authorizations/{application_id}` | outside bot client | sessionToken | — |
| `create_oauth_application` | `POST /oauth2/applications` | outside bot client | sessionToken | — |
| `get_oauth_applications_me` | `GET /oauth2/applications/@me` | bot | botToken, sessionToken | `$oauthApplications` |
| `get_oauth_application` | `GET /oauth2/applications/{id}` | outside bot client | sessionToken | — |
| `update_oauth_application` | `PATCH /oauth2/applications/{id}` | outside bot client | sessionToken | — |
| `delete_oauth_application` | `DELETE /oauth2/applications/{id}` | outside bot client | sessionToken | — |
| `update_bot_profile` | `PATCH /oauth2/applications/{id}/bot` | outside bot client | sessionToken | — |
| `reset_bot_token` | `POST /oauth2/applications/{id}/bot/reset-token` | outside bot client | sessionToken | — |
| `reset_client_secret` | `POST /oauth2/applications/{id}/client-secret/reset` | outside bot client | sessionToken | — |
| `get_public_application` | `GET /oauth2/applications/{id}/public` | public | no declared scheme | `$publicApplication` |
| `provide_oauth2_consent` | `POST /oauth2/authorize/consent` | outside bot client | sessionToken | — |
| `introspect_oauth2_token` | `POST /oauth2/introspect` | outside bot client | no declared scheme | — |
| `exchange_oauth2_token` | `POST /oauth2/token` | outside bot client | no declared scheme | — |
| `revoke_oauth2_token` | `POST /oauth2/token/revoke` | outside bot client | no declared scheme | — |
| `get_oauth2_userinfo` | `GET /oauth2/userinfo` | outside bot client | oauth2Token | — |
| `get_operator_pass_certificate` | `GET /operator-pass/certificates/{token}` | outside bot client | no declared scheme | — |
| `get_operator_pass_certificate_pdf` | `GET /operator-pass/certificates/{token}/pdf` | outside bot client | no declared scheme | — |
| `create_operator_pass_checkout` | `POST /operator-pass/checkout` | outside bot client | sessionToken | — |
| `update_operator_pass_labs_greeting` | `PUT /operator-pass/labs-greeting` | outside bot client | sessionToken | — |
| `update_operator_pass_labs_operators` | `PUT /operator-pass/labs-operators` | outside bot client | sessionToken | — |
| `join_operator_pass_labs` | `POST /operator-pass/labs/join` | outside bot client | sessionToken | — |
| `get_operator_pass_listing` | `GET /operator-pass/listing` | outside bot client | sessionToken | — |
| `update_operator_pass_listing` | `PUT /operator-pass/listing` | outside bot client | sessionToken | — |
| `get_operator_pass_offer` | `GET /operator-pass/offers/{offer_id}` | outside bot client | sessionToken | — |
| `withdraw_operator_pass_offer` | `DELETE /operator-pass/offers/{offer_id}` | outside bot client | sessionToken | — |
| `accept_operator_pass_offer` | `POST /operator-pass/offers/{offer_id}/accept` | outside bot client | sessionToken | — |
| `decline_operator_pass_offer` | `POST /operator-pass/offers/{offer_id}/decline` | outside bot client | sessionToken | — |
| `list_operator_passes` | `GET /operator-pass/passes` | outside bot client | sessionToken | — |
| `reset_operator_pass_certificate_link` | `POST /operator-pass/passes/{pass_id}/certificate-link/reset` | outside bot client | sessionToken | — |
| `create_operator_pass_offer` | `POST /operator-pass/passes/{pass_id}/offers` | outside bot client | sessionToken | — |
| `withdraw_operator_pass` | `POST /operator-pass/passes/{pass_id}/withdraw` | outside bot client | sessionToken | — |
| `list_operator_pass_purchases` | `GET /operator-pass/purchases` | outside bot client | sessionToken | — |
| `withdraw_operator_pass_purchase` | `POST /operator-pass/purchases/{purchase_id}/withdraw` | outside bot client | sessionToken | — |
| `get_operator_pass_latest_release` | `GET /operator-pass/releases/latest` | public | no declared scheme | `$operatorPassRelease` |
| `get_operator_pass_state` | `GET /operator-pass/state` | public | no declared scheme | `$operatorPassState` |
| `turn_on_operator_pass_visionary` | `POST /operator-pass/visionary/turn-on` | outside bot client | sessionToken | — |
| `get_operator_pass_wall` | `GET /operator-pass/wall` | public | no declared scheme | `$operatorPassWall` |
| `cancel_pending_subscription_change` | `POST /premium/cancel-pending-subscription-change` | outside bot client | sessionToken | — |
| `cancel_subscription` | `POST /premium/cancel-subscription` | outside bot client | sessionToken | — |
| `change_subscription_billing_cycle` | `POST /premium/change-subscription` | outside bot client | sessionToken | — |
| `get_current_subscription_price` | `GET /premium/current-subscription-price` | outside bot client | sessionToken | — |
| `create_customer_portal` | `POST /premium/customer-portal` | outside bot client | sessionToken | — |
| `end_premium_grace_period` | `POST /premium/grace/end` | outside bot client | sessionToken | — |
| `set_premium_perks_disabled` | `PATCH /premium/perks-disabled` | outside bot client | sessionToken | — |
| `get_price_ids` | `GET /premium/price-ids` | public | no declared scheme | `$premiumPrices` |
| `reactivate_subscription` | `POST /premium/reactivate-subscription` | outside bot client | sessionToken | — |
| `get_self_serve_refund_eligibility` | `GET /premium/refund-eligibility` | outside bot client | sessionToken | — |
| `self_serve_refund_latest_purchase` | `POST /premium/refund-latest` | outside bot client | sessionToken | — |
| `get_premium_state` | `GET /premium/state` | outside bot client | sessionToken | — |
| `get_store_billing_context` | `GET /premium/store` | outside bot client | sessionToken | — |
| `claim_app_store_transaction` | `POST /premium/store/app-store/transactions` | outside bot client | sessionToken | — |
| `claim_google_play_purchase` | `POST /premium/store/google-play/purchases` | outside bot client | sessionToken | — |
| `list_store_purchases` | `GET /premium/store/purchases` | outside bot client | sessionToken | — |
| `release_store_purchase` | `DELETE /premium/store/purchases/{purchase_id}` | outside bot client | sessionToken | — |
| `switch_subscription_to_list_price` | `POST /premium/switch-to-list-price` | outside bot client | sessionToken | — |
| `rejoin_visionary_guild` | `POST /premium/visionary/rejoin` | outside bot client | sessionToken | — |
| `list_plutonium_withdrawals` | `GET /premium/withdrawals` | outside bot client | sessionToken | — |
| `withdraw_plutonium_purchase` | `POST /premium/withdrawals/{purchase_id}` | outside bot client | sessionToken | — |
| `ack_read_states` | `POST /read-states/ack` | outside bot client | sessionToken | — |
| `ack_bulk_messages` | `POST /read-states/ack-bulk` | outside bot client | sessionToken | — |
| `create_dsa_report` | `POST /reports/dsa` | outside bot client | no declared scheme | — |
| `send_dsa_report_email` | `POST /reports/dsa/email/send` | outside bot client | no declared scheme | — |
| `verify_dsa_report_email` | `POST /reports/dsa/email/verify` | outside bot client | no declared scheme | — |
| `submit_guild_report_flow` | `POST /reports/flows/guild/submissions` | outside bot client | sessionToken | — |
| `submit_message_report_flow` | `POST /reports/flows/message/submissions` | outside bot client | sessionToken | — |
| `submit_user_report_flow` | `POST /reports/flows/user/submissions` | outside bot client | sessionToken | — |
| `get_report_flow` | `GET /reports/flows/{target_type}` | public | no declared scheme | `$reportFlow` |
| `search_messages` | `POST /search/messages` | bot | botToken, sessionToken | `$searchMessagesAdvanced` |
| `download_admin_signed_file` | `GET /signed-downloads/{filename}` | outside bot client | no declared scheme | — |
| `list_default_soundboard_sounds` | `GET /soundboard-default-sounds` | bot | botToken, sessionToken | `$soundboard` |
| `get_soundboard_sound_guild` | `GET /soundboard-sounds/{sound_id}/guild/{guild_id}` | bot | botToken, sessionToken | `$soundSource` |
| `create_stage_instance` | `POST /stage-instances` | bot | botToken, sessionToken | `$stageStart` |
| `get_stage_instance` | `GET /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageInfo` |
| `update_stage_instance` | `PATCH /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageTopic` |
| `delete_stage_instance` | `DELETE /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageEnd` |
| `get_sticker_metadata` | `GET /stickers/{sticker_id}/metadata` | bot | botToken, sessionToken | `$stickerMetadata` |
| `get_sticker_source` | `GET /stickers/{sticker_id}/source` | bot | botToken, sessionToken | `$stickerSource` |
| `get_stream_preview` | `GET /streams/{stream_key}/preview` | outside bot client | sessionToken | — |
| `upload_stream_preview` | `POST /streams/{stream_key}/preview` | outside bot client | sessionToken | — |
| `delete_stream_preview` | `DELETE /streams/{stream_key}/preview` | outside bot client | sessionToken | — |
| `create_stream_preview_upload_url` | `POST /streams/{stream_key}/preview/upload-url` | outside bot client | sessionToken | — |
| `update_stream_region` | `PATCH /streams/{stream_key}/stream` | outside bot client | sessionToken | — |
| `create_gift_checkout_session` | `POST /stripe/checkout/gift` | outside bot client | sessionToken | — |
| `create_checkout_session` | `POST /stripe/checkout/subscription` | outside bot client | sessionToken | — |
| `process_stripe_webhook` | `POST /stripe/webhook` | outside bot client | no declared scheme | — |
| `get_featured_tenor` | `GET /tenor/featured` | outside bot client | sessionToken | — |
| `register_tenor_share` | `POST /tenor/register-share` | outside bot client | sessionToken | — |
| `search_tenor` | `GET /tenor/search` | outside bot client | sessionToken | — |
| `get_tenor_search_suggestions` | `GET /tenor/suggest` | outside bot client | sessionToken | — |
| `get_trending_tenor` | `GET /tenor/trending-gifs` | outside bot client | sessionToken | — |
| `debug_unfurl` | `POST /unfurl` | outside bot client | sessionToken | — |
| `get_current_user` | `GET /users/@me` | bot | botToken, oauth2Token, sessionToken | `$selfUser` |
| `update_current_user` | `PATCH /users/@me` | outside bot client | sessionToken | — |
| `remove_age_range` | `DELETE /users/@me/age-range` | outside bot client | sessionToken | — |
| `submit_age_range` | `POST /users/@me/age-range` | outside bot client | sessionToken | — |
| `submit_play_integrity_age_range` | `POST /users/@me/age-range/play-integrity` | outside bot client | sessionToken | — |
| `create_app_attest_challenge` | `POST /users/@me/app-attest/challenge` | outside bot client | sessionToken | — |
| `register_app_attest_key` | `POST /users/@me/app-attest/keys` | outside bot client | sessionToken | — |
| `list_user_applications` | `GET /users/@me/applications` | outside bot client | sessionToken | — |
| `create_attachment_token` | `POST /users/@me/attachment-token` | outside bot client | sessionToken | — |
| `forget_authorized_ips` | `DELETE /users/@me/authorized-ips` | outside bot client | sessionToken | — |
| `list_billing_documents` | `GET /users/@me/billing/documents` | outside bot client | sessionToken | — |
| `download_billing_document` | `GET /users/@me/billing/documents/{document_id}/pdf` | outside bot client | sessionToken | — |
| `list_private_channels` | `GET /users/@me/channels` | bot | botToken, sessionToken | native only |
| `create_private_channel` | `POST /users/@me/channels` | bot | botToken, sessionToken | `$createDM` |
| `preload_messages_for_channels_alt` | `POST /users/@me/channels/messages/preload` | bot | botToken, sessionToken | `$preloadMessages` |
| `pin_direct_message_channel` | `PUT /users/@me/channels/{channel_id}/pin` | bot | botToken, sessionToken | native only |
| `unpin_direct_message_channel` | `DELETE /users/@me/channels/{channel_id}/pin` | bot | botToken, sessionToken | native only |
| `claim_account` | `POST /users/@me/claim` | outside bot client | sessionToken | — |
| `list_connections` | `GET /users/@me/connections` | outside bot client | oauth2Token, sessionToken | — |
| `initiate_connection` | `POST /users/@me/connections` | outside bot client | sessionToken | — |
| `authorize_bluesky_connection` | `POST /users/@me/connections/bluesky/authorize` | outside bot client | sessionToken | — |
| `authorize_oauth_connection` | `POST /users/@me/connections/oauth/{provider_id}/authorize` | outside bot client | sessionToken | — |
| `reorder_connections` | `PATCH /users/@me/connections/reorder` | outside bot client | sessionToken | — |
| `verify_and_create_connection` | `POST /users/@me/connections/verify` | outside bot client | sessionToken | — |
| `update_connection` | `PATCH /users/@me/connections/{type}/{connection_id}` | outside bot client | sessionToken | — |
| `delete_connection` | `DELETE /users/@me/connections/{type}/{connection_id}` | outside bot client | sessionToken | — |
| `set_user_date_of_birth` | `PUT /users/@me/date-of-birth` | outside bot client | sessionToken | — |
| `skip_user_date_of_birth` | `POST /users/@me/date-of-birth/skip` | outside bot client | sessionToken | — |
| `delete_current_user_account` | `POST /users/@me/delete` | outside bot client | sessionToken | — |
| `disable_current_user_account` | `POST /users/@me/disable` | outside bot client | sessionToken | — |
| `apply_email_change` | `POST /users/@me/email-change/apply` | outside bot client | sessionToken | — |
| `request_bounced_email_replacement` | `POST /users/@me/email-change/bounced/request-new` | outside bot client | sessionToken | — |
| `resend_bounced_email_replacement_code` | `POST /users/@me/email-change/bounced/resend-new` | outside bot client | sessionToken | — |
| `verify_bounced_email_replacement` | `POST /users/@me/email-change/bounced/verify-new` | outside bot client | sessionToken | — |
| `request_new_email_address` | `POST /users/@me/email-change/request-new` | outside bot client | sessionToken | — |
| `resend_new_email_confirmation` | `POST /users/@me/email-change/resend-new` | outside bot client | sessionToken | — |
| `resend_original_email_confirmation` | `POST /users/@me/email-change/resend-original` | outside bot client | sessionToken | — |
| `start_email_change` | `POST /users/@me/email-change/start` | outside bot client | sessionToken | — |
| `verify_new_email_address` | `POST /users/@me/email-change/verify-new` | outside bot client | sessionToken | — |
| `verify_original_email_address` | `POST /users/@me/email-change/verify-original` | outside bot client | sessionToken | — |
| `confirm_email_verification` | `POST /users/@me/email-verification/confirm` | outside bot client | sessionToken | — |
| `send_email_verification_code` | `POST /users/@me/email-verification/send` | outside bot client | sessionToken | — |
| `set_entrance_sound_selection` | `PUT /users/@me/entrance-sound-selections` | outside bot client | sessionToken | — |
| `list_entrance_sounds` | `GET /users/@me/entrance-sounds` | outside bot client | sessionToken | — |
| `upload_entrance_sound` | `POST /users/@me/entrance-sounds` | outside bot client | sessionToken | — |
| `rename_entrance_sound` | `PATCH /users/@me/entrance-sounds/{sound_id}` | outside bot client | sessionToken | — |
| `delete_entrance_sound` | `DELETE /users/@me/entrance-sounds/{sound_id}` | outside bot client | sessionToken | — |
| `resolve_gif_urls` | `POST /users/@me/favorite-gifs/resolve` | outside bot client | sessionToken | — |
| `list_favorite_items` | `GET /users/@me/favorites` | outside bot client | sessionToken | — |
| `favorite_item` | `POST /users/@me/favorites` | outside bot client | sessionToken | — |
| `boot_favorite_items` | `GET /users/@me/favorites/boot` | outside bot client | sessionToken | — |
| `bulk_unfavorite_items` | `POST /users/@me/favorites/bulk-delete` | outside bot client | sessionToken | — |
| `search_favorite_items` | `GET /users/@me/favorites/search` | outside bot client | sessionToken | — |
| `get_favorites_state` | `GET /users/@me/favorites/state` | outside bot client | sessionToken | — |
| `upload_favorite_item` | `POST /users/@me/favorites/upload` | outside bot client | sessionToken | — |
| `get_favorite_item` | `GET /users/@me/favorites/{item_id}` | outside bot client | sessionToken | — |
| `update_favorite_item` | `PATCH /users/@me/favorites/{item_id}` | outside bot client | sessionToken | — |
| `unfavorite_item` | `DELETE /users/@me/favorites/{item_id}` | outside bot client | sessionToken | — |
| `restore_favorite_file` | `PUT /users/@me/favorites/{item_id}/file` | outside bot client | sessionToken | — |
| `list_user_gifts` | `GET /users/@me/gifts` | outside bot client | sessionToken | — |
| `create_user_gift_links` | `POST /users/@me/gifts/links` | outside bot client | sessionToken | — |
| `update_user_gift_claim_rules` | `PATCH /users/@me/gifts/{code}` | outside bot client | sessionToken | — |
| `create_user_gift_link` | `POST /users/@me/gifts/{code}/link` | outside bot client | sessionToken | — |
| `delete_user_gift_link` | `DELETE /users/@me/gifts/{code}/link` | outside bot client | sessionToken | — |
| `list_my_guild_visits` | `GET /users/@me/guild-visits` | outside bot client | sessionToken | — |
| `leave_guild_visit` | `DELETE /users/@me/guild-visits/{guild_id}` | outside bot client | sessionToken | — |
| `join_visited_guild` | `POST /users/@me/guild-visits/{guild_id}/join` | outside bot client | sessionToken | — |
| `list_guilds` | `GET /users/@me/guilds` | bot | botToken, oauth2Token, sessionToken | `$selfGuilds` |
| `update_dm_notification_settings` | `PATCH /users/@me/guilds/@me/settings` | outside bot client | sessionToken | — |
| `leave_guild` | `DELETE /users/@me/guilds/{guild_id}` | bot | botToken, sessionToken | `$leaveGuild` |
| `bulk_delete_my_messages_in_guild` | `POST /users/@me/guilds/{guild_id}/messages/bulk-delete-mine` | bot | botToken, sessionToken | `$deleteMyMessages` |
| `update_guild_settings_for_user` | `PATCH /users/@me/guilds/{guild_id}/settings` | outside bot client | sessionToken | — |
| `request_data_harvest` | `POST /users/@me/harvest` | outside bot client | sessionToken | — |
| `request_filtered_data_harvest` | `POST /users/@me/harvest/filtered` | outside bot client | sessionToken | — |
| `get_latest_data_harvest` | `GET /users/@me/harvest/latest` | outside bot client | sessionToken | — |
| `get_data_harvest_status` | `GET /users/@me/harvest/{harvest_id}` | outside bot client | sessionToken | — |
| `get_data_harvest_download_url` | `GET /users/@me/harvest/{harvest_id}/download` | outside bot client | sessionToken | — |
| `list_legacy_sounds` | `GET /users/@me/legacy-sounds` | outside bot client | sessionToken | — |
| `delete_legacy_sound` | `DELETE /users/@me/legacy-sounds/{sound_id}` | outside bot client | sessionToken | — |
| `list_favorite_memes` | `GET /users/@me/memes` | outside bot client | sessionToken | — |
| `create_meme_from_url` | `POST /users/@me/memes` | outside bot client | sessionToken | — |
| `get_favorite_meme` | `GET /users/@me/memes/{meme_id}` | outside bot client | sessionToken | — |
| `update_favorite_meme` | `PATCH /users/@me/memes/{meme_id}` | outside bot client | sessionToken | — |
| `delete_favorite_meme` | `DELETE /users/@me/memes/{meme_id}` | outside bot client | sessionToken | — |
| `list_mentions_for_current_user` | `GET /users/@me/mentions` | outside bot client | sessionToken | — |
| `mark_mentions_read` | `POST /users/@me/mentions/read` | outside bot client | sessionToken | — |
| `delete_mention` | `DELETE /users/@me/mentions/{message_id}` | outside bot client | sessionToken | — |
| `bulk_delete_my_messages` | `POST /users/@me/messages/bulk-delete-mine` | outside bot client | sessionToken | — |
| `request_bulk_message_deletion` | `POST /users/@me/messages/delete` | outside bot client | sessionToken | — |
| `cancel_bulk_message_deletion` | `DELETE /users/@me/messages/delete` | outside bot client | sessionToken | — |
| `get_backup_codes_mfa` | `POST /users/@me/mfa/backup-codes` | outside bot client | sessionToken | — |
| `start_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge` | outside bot client | sessionToken | — |
| `regenerate_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/regenerate` | outside bot client | sessionToken | — |
| `resend_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/resend` | outside bot client | sessionToken | — |
| `verify_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/verify` | outside bot client | sessionToken | — |
| `disable_totp_mfa` | `POST /users/@me/mfa/totp/disable` | outside bot client | sessionToken | — |
| `enable_totp_mfa` | `POST /users/@me/mfa/totp/enable` | outside bot client | sessionToken | — |
| `list_webauthn_credentials` | `GET /users/@me/mfa/webauthn/credentials` | outside bot client | sessionToken | — |
| `register_webauthn_credential` | `POST /users/@me/mfa/webauthn/credentials` | outside bot client | sessionToken | — |
| `get_webauthn_registration_options` | `POST /users/@me/mfa/webauthn/credentials/registration-options` | outside bot client | sessionToken | — |
| `update_webauthn_credential` | `PATCH /users/@me/mfa/webauthn/credentials/{credential_id}` | outside bot client | sessionToken | — |
| `delete_webauthn_credential` | `DELETE /users/@me/mfa/webauthn/credentials/{credential_id}` | outside bot client | sessionToken | — |
| `get_webauthn_migration` | `GET /users/@me/mfa/webauthn/migration` | outside bot client | sessionToken | — |
| `complete_webauthn_migration` | `POST /users/@me/mfa/webauthn/migration` | outside bot client | sessionToken | — |
| `get_webauthn_migration_registration_options` | `POST /users/@me/mfa/webauthn/migration/registration-options` | outside bot client | sessionToken | — |
| `set_webauthn_two_factor` | `PUT /users/@me/mfa/webauthn/two-factor` | outside bot client | sessionToken | — |
| `register_mobile_push_device` | `POST /users/@me/mobile-devices` | outside bot client | sessionToken | — |
| `list_mobile_push_devices` | `GET /users/@me/mobile-devices` | outside bot client | sessionToken | — |
| `unregister_mobile_push_device` | `POST /users/@me/mobile-devices/unregister` | outside bot client | sessionToken | — |
| `delete_mobile_push_device` | `DELETE /users/@me/mobile-devices/{device_id}` | outside bot client | sessionToken | — |
| `list_current_user_notes` | `GET /users/@me/notes` | outside bot client | sessionToken | — |
| `get_note_on_user` | `GET /users/@me/notes/{target_id}` | outside bot client | sessionToken | — |
| `set_note_on_user` | `PUT /users/@me/notes/{target_id}` | outside bot client | sessionToken | — |
| `start_passkey_bridge_sudo` | `POST /users/@me/passkey-bridge` | outside bot client | sessionToken | — |
| `redeem_passkey_bridge_sudo` | `POST /users/@me/passkey-bridge/{ceremony_id}/redeem` | outside bot client | sessionToken | — |
| `update_current_user_password` | `POST /users/@me/password` | outside bot client | sessionToken | — |
| `complete_password_change` | `POST /users/@me/password-change/complete` | outside bot client | sessionToken | — |
| `resend_password_change_code` | `POST /users/@me/password-change/resend` | outside bot client | sessionToken | — |
| `start_password_change` | `POST /users/@me/password-change/start` | outside bot client | sessionToken | — |
| `verify_password_change_code` | `POST /users/@me/password-change/verify` | outside bot client | sessionToken | — |
| `create_play_integrity_challenge` | `POST /users/@me/play-integrity/challenge` | outside bot client | sessionToken | — |
| `preload_messages_for_channels` | `POST /users/@me/preload-messages` | bot | botToken, sessionToken | `$preloadMessages` |
| `reset_current_user_premium_state` | `POST /users/@me/premium/reset` | outside bot client | sessionToken | — |
| `preview_profile_badges` | `POST /users/@me/profile-badges/preview` | outside bot client | sessionToken | — |
| `rotate_push_subscription` | `POST /users/@me/push/rotate` | outside bot client | sessionToken | — |
| `subscribe_to_push_notifications` | `POST /users/@me/push/subscribe` | outside bot client | sessionToken | — |
| `list_push_subscriptions` | `GET /users/@me/push/subscriptions` | outside bot client | sessionToken | — |
| `unsubscribe_from_push_notifications` | `DELETE /users/@me/push/subscriptions/{subscription_id}` | outside bot client | sessionToken | — |
| `get_recovery_kit_status` | `GET /users/@me/recovery-kit` | outside bot client | sessionToken | — |
| `create_recovery_kit` | `POST /users/@me/recovery-kit` | outside bot client | sessionToken | — |
| `list_user_relationships` | `GET /users/@me/relationships` | outside bot client | sessionToken | — |
| `send_friend_request_by_tag` | `POST /users/@me/relationships` | outside bot client | sessionToken | — |
| `bulk_ignore_friend_requests` | `POST /users/@me/relationships/bulk-ignore` | outside bot client | sessionToken | — |
| `send_friend_request` | `POST /users/@me/relationships/{user_id}` | outside bot client | sessionToken | — |
| `accept_or_update_friend_request` | `PUT /users/@me/relationships/{user_id}` | outside bot client | sessionToken | — |
| `remove_relationship` | `DELETE /users/@me/relationships/{user_id}` | outside bot client | sessionToken | — |
| `update_relationship_nickname` | `PATCH /users/@me/relationships/{user_id}` | outside bot client | sessionToken | — |
| `list_saved_messages` | `GET /users/@me/saved-messages` | outside bot client | sessionToken | — |
| `save_message` | `POST /users/@me/saved-messages` | outside bot client | sessionToken | — |
| `unsave_message` | `DELETE /users/@me/saved-messages/{message_id}` | outside bot client | sessionToken | — |
| `get_current_user_settings` | `GET /users/@me/settings` | outside bot client | sessionToken | — |
| `update_current_user_settings` | `PATCH /users/@me/settings` | outside bot client | sessionToken | — |
| `update_voice_activity_sharing_default` | `PUT /users/@me/settings/voice-activity-sharing` | outside bot client | sessionToken | — |
| `unlink_sso` | `DELETE /users/@me/sso` | outside bot client | sessionToken | — |
| `start_sso_link` | `POST /users/@me/sso/link/start` | outside bot client | sessionToken | — |
| `send_sudo_email_code` | `POST /users/@me/sudo/email-code` | outside bot client | sessionToken | — |
| `list_sudo_mfa_methods` | `GET /users/@me/sudo/mfa-methods` | outside bot client | sessionToken | — |
| `get_sudo_webauthn_authentication_options` | `POST /users/@me/sudo/webauthn/authentication-options` | outside bot client | sessionToken | — |
| `accept_updated_terms` | `POST /users/@me/terms-acceptance` | outside bot client | sessionToken | — |
| `create_theme` | `POST /users/@me/themes` | outside bot client | sessionToken | — |
| `check_username_tag_availability` | `GET /users/check-tag` | bot | botToken, sessionToken | `$usernameTagAvailable` |
| `get_user_profile` | `GET /users/{target_id}/profile` | bot | botToken, sessionToken | `$userProfile` |
| `get_user_by_id` | `GET /users/{user_id}` | bot | botToken, sessionToken | `$user` |
| `play_entrance_sound` | `POST /voice/channels/{channel_id}/entrance-sound` | outside bot client | sessionToken | — |
| `create_voice_fluxer_voice_outcome_report` | `POST /voice/fluxer-voice/outcome-reports` | bot | botToken, sessionToken | native only |
| `create_voice_fluxer_voice_server_check` | `POST /voice/fluxer-voice/server-checks` | bot | botToken, sessionToken | native only |
| `create_voice_join` | `POST /voice/join` | outside bot client | no declared scheme | — |
| `preview_voice_join` | `POST /voice/join/preview` | outside bot client | no declared scheme | — |
| `get_voice_node` | `GET /voice/node` | outside bot client | no declared scheme | — |
| `update_voice_node` | `PATCH /voice/node` | outside bot client | no declared scheme | — |
| `delete_voice_node` | `DELETE /voice/node` | outside bot client | no declared scheme | — |
| `create_voice_p2p_connection_reports` | `POST /voice/p2p/connection-reports` | outside bot client | sessionToken | — |
| `publish_voice_public_key` | `PUT /voice/public-keys` | outside bot client | sessionToken | — |
| `match_voice_public_key` | `POST /voice/{user_id}/match-public-key` | outside bot client | sessionToken | — |
| `get_webhook` | `GET /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$webhookInfo` |
| `update_webhook` | `PATCH /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$editWebhook` |
| `delete_webhook` | `DELETE /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$deleteWebhook` |
| `get_webhook_with_token` | `GET /webhooks/{webhook_id}/{token}` | webhook | no declared scheme | native only |
| `update_webhook_with_token` | `PATCH /webhooks/{webhook_id}/{token}` | webhook | no declared scheme | `$editWebhook` |
| `delete_webhook_with_token` | `DELETE /webhooks/{webhook_id}/{token}` | webhook | no declared scheme | `$deleteWebhook` |
| `execute_webhook` | `POST /webhooks/{webhook_id}/{token}` | webhook | no declared scheme | `$sendWebhook` |
| `execute_github_webhook` | `POST /webhooks/{webhook_id}/{token}/github` | webhook | no declared scheme | native only |
| `execute_instatus_webhook` | `POST /webhooks/{webhook_id}/{token}/instatus` | webhook | no declared scheme | native only |
| `execute_libredesk_webhook` | `POST /webhooks/{webhook_id}/{token}/libredesk` | webhook | no declared scheme | native only |
| `get_webhook_message` | `GET /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | no declared scheme | `$fetchWebhookMessage` |
| `edit_webhook_message` | `PATCH /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | no declared scheme | `$editWebhookMessage` |
| `delete_webhook_message` | `DELETE /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | no declared scheme | `$deleteWebhookMessage` |
| `execute_slack_webhook` | `POST /webhooks/{webhook_id}/{token}/slack` | webhook | no declared scheme | native only |
