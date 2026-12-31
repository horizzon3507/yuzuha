# Operações HTTP do Fluxer

Fonte [OpenAPI do Fluxer](https://fluxer.com/api/v1/openapi.json), SHA-256 `d625fde0c79c9873fcc39601bee1cd3e9b37fd22dc70d6fd0223e3f347a9ab62`.

O cliente independente `yuzuha/api/full` oferece chamadas tipadas e validação para as 492 operações.
O cliente de bot `yuzuha/api` oferece 183 das 492 operações deste inventário.
A coluna de acesso identifica a credencial enviada pelo cliente. Suporte de rota e tipos não comprova autorização no servidor nem cobertura no function mode.
O gateway usa a autenticação do bot. Webhooks com token na URL e consultas públicas não enviam o token do bot.
Operações fora do cliente de bot incluem sessões pessoais, serviços internos, integrações com credenciais próprias e administração.

A última coluna indica uma função relacionada à tarefa. Ela pode usar cache, composição ou apenas parte dos parâmetros.
Por exemplo, `$voiceState` lê o rastreador do Gateway. A associação não comprova uma chamada HTTP idêntica.
“Só nativo” indica ausência de função mapeada, inclusive em operações com credenciais ou efeitos de ciclo de vida.

## Operações sem função de script

Das 183 operações do cliente de bot, 164 têm uma função relacionada. As outras 19 estão agrupadas abaixo.

- `logout_user`, `delete_guild`. Encerrar a sessão ou excluir um servidor exige controle explícito do ciclo de vida pelo operador.
- `request_presigned_message_attachment_uploads`, `abort_multipart_message_attachment_uploads`, `complete_multipart_message_attachment_uploads`. O adaptador deve controlar URLs assinadas e o estado do envio em partes.
- `bulk_delete_my_messages_in_channel`, `purge_personal_notes_messages`. A exclusão integral de histórico ou notas não tem o limite de 100 mensagens de `$bulkDeleteMyMessages`.
- `get_gift_code`, `get_webhook_with_token`. As consultas usam códigos resgatáveis ou tokens no caminho. Para metadados de webhook, prefira `$webhookInfo` com o bot.
- `get_client_geolocation`, `list_private_channels`, `pin_direct_message_channel`, `unpin_direct_message_channel`. Localização do servidor, lista de conversas privadas e preferências da conta não pertencem ao contexto de um comando.
- `create_voice_fluxer_voice_outcome_report`, `create_voice_fluxer_voice_server_check`. Essas operações dependem do estado da conexão e da telemetria do cliente de voz.
- `execute_github_webhook`, `execute_instatus_webhook`, `execute_libredesk_webhook`, `execute_slack_webhook`. Ainda faltam adaptadores de script para os formatos de terceiros e o tratamento dos tokens dessas integrações.

## Inventário

| Operação | HTTP | Acesso | OpenAPI | Script relacionado |
|---|---|---|---|---|
| `get_well_known_fluxer` | `GET /.well-known/fluxer` | public | sem esquema declarado | `$instanceInfo` |
| `get_current_user_applications` | `GET /applications/@me` | bot | botToken | `$applicationInfo` |
| `refresh_attachment_urls` | `POST /attachments/refresh-urls` | bot | botToken, sessionToken | `$refreshAttachmentUrls` |
| `revoke_admin_access` | `POST /auth/admin-access/revoke` | fora do cliente de bot | sessionToken | — |
| `authorize_ip_address` | `POST /auth/authorize-ip` | fora do cliente de bot | sem esquema declarado | — |
| `send_email_code` | `POST /auth/email-code/send` | fora do cliente de bot | sem esquema declarado | — |
| `verify_email_code` | `POST /auth/email-code/verify` | fora do cliente de bot | sem esquema declarado | — |
| `revert_email_change` | `POST /auth/email-revert` | fora do cliente de bot | sem esquema declarado | — |
| `forgot_password` | `POST /auth/forgot` | fora do cliente de bot | sem esquema declarado | — |
| `complete_handoff` | `POST /auth/handoff/complete` | fora do cliente de bot | sem esquema declarado | — |
| `initiate_handoff` | `POST /auth/handoff/initiate` | fora do cliente de bot | sem esquema declarado | — |
| `cancel_handoff` | `DELETE /auth/handoff/{code}` | fora do cliente de bot | sem esquema declarado | — |
| `deny_handoff` | `POST /auth/handoff/{code}/deny` | fora do cliente de bot | sem esquema declarado | — |
| `get_handoff_info` | `GET /auth/handoff/{code}/info` | fora do cliente de bot | sem esquema declarado | — |
| `get_handoff_status` | `GET /auth/handoff/{code}/status` | fora do cliente de bot | sem esquema declarado | — |
| `get_handoff_status_with_secret` | `POST /auth/handoff/{code}/status` | fora do cliente de bot | sem esquema declarado | — |
| `identify_account` | `POST /auth/identify` | fora do cliente de bot | sem esquema declarado | — |
| `poll_ip_authorization` | `GET /auth/ip-authorization/poll` | fora do cliente de bot | sem esquema declarado | — |
| `resend_ip_authorization` | `POST /auth/ip-authorization/resend` | fora do cliente de bot | sem esquema declarado | — |
| `login_user` | `POST /auth/login` | fora do cliente de bot | sem esquema declarado | — |
| `login_with_totp` | `POST /auth/login/mfa/totp` | fora do cliente de bot | sem esquema declarado | — |
| `login_with_webauthn_mfa` | `POST /auth/login/mfa/webauthn` | fora do cliente de bot | sem esquema declarado | — |
| `get_webauthn_mfa_options` | `POST /auth/login/mfa/webauthn/authentication-options` | fora do cliente de bot | sem esquema declarado | — |
| `logout_user` | `POST /auth/logout` | bot | botToken, sessionToken | só nativo |
| `create_origin_handoff` | `POST /auth/origin-handoff` | fora do cliente de bot | sessionToken | — |
| `redeem_origin_handoff` | `POST /auth/origin-handoff/redeem` | fora do cliente de bot | sem esquema declarado | — |
| `start_passkey_bridge_login` | `POST /auth/passkey-bridge` | fora do cliente de bot | sem esquema declarado | — |
| `cancel_passkey_bridge` | `POST /auth/passkey-bridge/{ceremony_id}/cancel` | fora do cliente de bot | sem esquema declarado | — |
| `complete_passkey_bridge` | `POST /auth/passkey-bridge/{ceremony_id}/complete` | fora do cliente de bot | sem esquema declarado | — |
| `get_passkey_bridge_options` | `POST /auth/passkey-bridge/{ceremony_id}/options` | fora do cliente de bot | sem esquema declarado | — |
| `redeem_passkey_bridge_login` | `POST /auth/passkey-bridge/{ceremony_id}/redeem` | fora do cliente de bot | sem esquema declarado | — |
| `recover_account` | `POST /auth/recover` | fora do cliente de bot | sem esquema declarado | — |
| `register_account` | `POST /auth/register` | fora do cliente de bot | sem esquema declarado | — |
| `create_account_handoff` | `POST /auth/register/handoff` | fora do cliente de bot | sem esquema declarado | — |
| `get_account_handoff_challenge` | `GET /auth/register/handoff/challenge` | fora do cliente de bot | sem esquema declarado | — |
| `redeem_account_handoff` | `POST /auth/register/handoff/redeem` | fora do cliente de bot | sem esquema declarado | — |
| `reset_password` | `POST /auth/reset` | fora do cliente de bot | sem esquema declarado | — |
| `validate_reset_password_token` | `GET /auth/reset/{token}` | fora do cliente de bot | sem esquema declarado | — |
| `list_auth_sessions` | `GET /auth/sessions` | fora do cliente de bot | sessionToken | — |
| `logout_all_sessions` | `POST /auth/sessions/logout` | fora do cliente de bot | sessionToken | — |
| `redeem_sign_in_link` | `POST /auth/sign-in-link` | fora do cliente de bot | sem esquema declarado | — |
| `complete_sso` | `POST /auth/sso/complete` | fora do cliente de bot | sem esquema declarado | — |
| `start_sso` | `POST /auth/sso/start` | fora do cliente de bot | sem esquema declarado | — |
| `get_sso_status` | `GET /auth/sso/status` | fora do cliente de bot | sem esquema declarado | — |
| `get_username_availability` | `GET /auth/username-availability` | fora do cliente de bot | sem esquema declarado | — |
| `get_username_suggestions` | `POST /auth/username-suggestions` | fora do cliente de bot | sem esquema declarado | — |
| `verify_email` | `POST /auth/verify` | fora do cliente de bot | sem esquema declarado | — |
| `resend_verification_email` | `POST /auth/verify/resend` | fora do cliente de bot | sessionToken | — |
| `authenticate_with_webauthn` | `POST /auth/webauthn/authenticate` | fora do cliente de bot | sem esquema declarado | — |
| `get_webauthn_authentication_options` | `POST /auth/webauthn/authentication-options` | fora do cliente de bot | sem esquema declarado | — |
| `bulk_list_channel_messages` | `POST /channels/messages/bulk` | fora do cliente de bot | sessionToken | — |
| `get_channel` | `GET /channels/{channel_id}` | bot | botToken, sessionToken | `$channel` |
| `update_channel` | `PATCH /channels/{channel_id}` | bot | botToken, sessionToken | `$editChannel` |
| `delete_channel` | `DELETE /channels/{channel_id}` | bot | botToken, sessionToken | `$deleteChannel` |
| `request_presigned_message_attachment_uploads` | `POST /channels/{channel_id}/attachments` | bot | botToken, sessionToken | só nativo |
| `abort_multipart_message_attachment_uploads` | `POST /channels/{channel_id}/attachments/abort` | bot | botToken, sessionToken | só nativo |
| `complete_multipart_message_attachment_uploads` | `POST /channels/{channel_id}/attachments/complete` | bot | botToken, sessionToken | só nativo |
| `get_call_eligibility` | `GET /channels/{channel_id}/call` | fora do cliente de bot | sessionToken | — |
| `update_call_region` | `PATCH /channels/{channel_id}/call` | fora do cliente de bot | sessionToken | — |
| `end_call` | `POST /channels/{channel_id}/call/end` | fora do cliente de bot | sessionToken | — |
| `ring_call_recipients` | `POST /channels/{channel_id}/call/ring` | fora do cliente de bot | sessionToken | — |
| `stop_ringing_call_recipients` | `POST /channels/{channel_id}/call/stop-ringing` | fora do cliente de bot | sessionToken | — |
| `send_custom_call_sound` | `POST /channels/{channel_id}/custom-call-sounds` | bot | botToken, sessionToken | `$entranceSound` |
| `get_channel_follower_stats` | `GET /channels/{channel_id}/follower-stats` | bot | botToken, sessionToken | `$announcementFollowerStats` |
| `follow_channel` | `POST /channels/{channel_id}/followers` | bot | botToken, sessionToken | `$followAnnouncement` |
| `create_channel_invite` | `POST /channels/{channel_id}/invites` | bot | botToken, sessionToken | `$createInvite` |
| `list_channel_invites` | `GET /channels/{channel_id}/invites` | bot | botToken, sessionToken | `$channelInvites` |
| `list_messages` | `GET /channels/{channel_id}/messages` | bot | botToken, sessionToken | `$messages` |
| `send_message` | `POST /channels/{channel_id}/messages` | bot | botToken, sessionToken | `$sendMessage` |
| `clear_channel_read_state` | `DELETE /channels/{channel_id}/messages/ack` | bot | botToken, sessionToken | `$clearReadState` |
| `bulk_delete_messages` | `POST /channels/{channel_id}/messages/bulk-delete` | bot | botToken, sessionToken | `$bulkDelete` |
| `bulk_delete_my_messages_in_channel` | `POST /channels/{channel_id}/messages/bulk-delete-mine` | bot | botToken, sessionToken | só nativo |
| `list_pinned_messages` | `GET /channels/{channel_id}/messages/pins` | bot | botToken, sessionToken | `$pinnedMessagesPage` |
| `purge_personal_notes_messages` | `POST /channels/{channel_id}/messages/purge` | bot | botToken, sessionToken | só nativo |
| `get_message` | `GET /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$fetchMessage` |
| `edit_message` | `PATCH /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$editMessage` |
| `delete_message` | `DELETE /channels/{channel_id}/messages/{message_id}` | bot | botToken, sessionToken | `$deleteMessage` |
| `acknowledge_message` | `POST /channels/{channel_id}/messages/{message_id}/ack` | fora do cliente de bot | sessionToken | — |
| `delete_message_attachment` | `DELETE /channels/{channel_id}/messages/{message_id}/attachments/{attachment_id}` | bot | botToken, sessionToken | `$deleteAttachment` |
| `crosspost_message` | `POST /channels/{channel_id}/messages/{message_id}/crosspost` | bot | botToken, sessionToken | `$crosspost` |
| `get_message_crosspost_source` | `GET /channels/{channel_id}/messages/{message_id}/crosspost-source` | bot | botToken, sessionToken | `$crosspostSource` |
| `create_meme_from_message` | `POST /channels/{channel_id}/messages/{message_id}/memes` | fora do cliente de bot | sessionToken | — |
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
| `set_poll_votes` | `PUT /channels/{channel_id}/polls/{message_id}/answers/@me` | fora do cliente de bot | sessionToken | — |
| `list_poll_answer_voters` | `GET /channels/{channel_id}/polls/{message_id}/answers/{answer_id}` | bot | botToken, sessionToken | `$pollVoters` |
| `end_poll` | `POST /channels/{channel_id}/polls/{message_id}/expire` | bot | botToken, sessionToken | `$endPoll` |
| `get_channel_post_data` | `POST /channels/{channel_id}/post-data` | bot | botToken, sessionToken | `$channelPostData` |
| `add_group_dm_recipient` | `PUT /channels/{channel_id}/recipients/{user_id}` | bot | botToken, sessionToken | `$addRecipient` |
| `remove_group_dm_recipient` | `DELETE /channels/{channel_id}/recipients/{user_id}` | bot | botToken, sessionToken | `$removeRecipient` |
| `list_rtc_regions` | `GET /channels/{channel_id}/rtc-regions` | fora do cliente de bot | sessionToken | — |
| `send_soundboard_sound` | `POST /channels/{channel_id}/send-soundboard-sound` | bot | botToken, sessionToken | `$soundSend` |
| `get_channel_slowmode_state` | `GET /channels/{channel_id}/slowmode` | bot | botToken, sessionToken | `$fetchSlowmode` |
| `create_forum_tag` | `POST /channels/{channel_id}/tags` | bot | botToken, sessionToken | `$createForumTag` |
| `update_forum_tag` | `PUT /channels/{channel_id}/tags/{tag_id}` | bot | botToken, sessionToken | `$editForumTag` |
| `delete_forum_tag` | `DELETE /channels/{channel_id}/tags/{tag_id}` | bot | botToken, sessionToken | `$deleteForumTag` |
| `list_thread_members` | `GET /channels/{channel_id}/thread-members` | bot | botToken | `$threadMembers` |
| `join_thread` | `PUT /channels/{channel_id}/thread-members/@me` | bot | botToken, sessionToken | `$joinThread` |
| `leave_thread` | `DELETE /channels/{channel_id}/thread-members/@me` | bot | botToken, sessionToken | `$leaveThread` |
| `update_thread_member_settings` | `PATCH /channels/{channel_id}/thread-members/@me/settings` | fora do cliente de bot | sessionToken | — |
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
| `get_discovery_channel_preview` | `GET /discovery/guilds/{guild_id}/channels/{channel_id}` | fora do cliente de bot | sessionToken | — |
| `join_discovery_guild` | `POST /discovery/guilds/{guild_id}/join` | fora do cliente de bot | sessionToken | — |
| `visit_discovery_guild` | `POST /discovery/guilds/{guild_id}/visit` | fora do cliente de bot | sessionToken | — |
| `cancel_donation_with_link` | `POST /donations/cancel` | fora do cliente de bot | sem esquema declarado | — |
| `create_donation_checkout` | `POST /donations/checkout` | fora do cliente de bot | sem esquema declarado | — |
| `manage_donation` | `GET /donations/manage` | fora do cliente de bot | sem esquema declarado | — |
| `redeem_donation_magic_link` | `POST /donations/manage` | fora do cliente de bot | sem esquema declarado | — |
| `request_donation_magic_link` | `POST /donations/request-link` | fora do cliente de bot | sem esquema declarado | — |
| `get_emoji_metadata` | `GET /emojis/{emoji_id}/metadata` | bot | botToken, sessionToken | `$emojiMetadata` |
| `get_emoji_source` | `GET /emojis/{emoji_id}/source` | bot | botToken, sessionToken | `$emojiSource` |
| `get_experiments` | `GET /experiments` | bot | sessionToken, botToken | `$experiments` |
| `get_gateway_bot` | `GET /gateway/bot` | bot | sem esquema declarado | `$gatewayInfo` |
| `get_featured_gifs` | `GET /gifs/featured` | fora do cliente de bot | sessionToken | — |
| `register_gifs_share` | `POST /gifs/register-share` | fora do cliente de bot | sessionToken | — |
| `search_gifs` | `GET /gifs/search` | fora do cliente de bot | sessionToken | — |
| `get_gifs_search_suggestions` | `GET /gifs/suggest` | fora do cliente de bot | sessionToken | — |
| `get_trending_gifs` | `GET /gifs/trending` | fora do cliente de bot | sessionToken | — |
| `get_gift_code` | `GET /gifts/{code}` | public | sem esquema declarado | só nativo |
| `redeem_gift_code` | `POST /gifts/{code}/redeem` | fora do cliente de bot | sessionToken | — |
| `create_guild` | `POST /guilds` | fora do cliente de bot | sessionToken | — |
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
| `delete_guild` | `POST /guilds/{guild_id}/delete` | bot | botToken, sessionToken | só nativo |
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
| `download_data_harvest_archive` | `GET /harvest-downloads/{harvest_id}` | fora do cliente de bot | sem esquema declarado | — |
| `list_instance_badges` | `GET /instance/badges` | public | sem esquema declarado | `$instanceBadges` |
| `set_instance_account_identity` | `PUT /instance/setup/account-identity` | fora do cliente de bot | sem esquema declarado | — |
| `check_instance_setup_token` | `POST /instance/setup/token-checks` | fora do cliente de bot | sem esquema declarado | — |
| `get_invite` | `GET /invites/{invite_code}` | public | sem esquema declarado | `$inviteInfo` |
| `accept_invite` | `POST /invites/{invite_code}` | fora do cliente de bot | sessionToken | — |
| `delete_invite` | `DELETE /invites/{invite_code}` | bot | botToken, sessionToken | `$deleteInvite` |
| `visit_invite_guild` | `POST /invites/{invite_code}/visit` | fora do cliente de bot | sessionToken | — |
| `get_client_geolocation` | `GET /ip` | public | sem esquema declarado | só nativo |
| `get_featured_klipy` | `GET /klipy/featured` | fora do cliente de bot | sessionToken | — |
| `register_klipy_share` | `POST /klipy/register-share` | fora do cliente de bot | sessionToken | — |
| `search_klipy` | `GET /klipy/search` | fora do cliente de bot | sessionToken | — |
| `get_klipy_search_suggestions` | `GET /klipy/suggest` | fora do cliente de bot | sessionToken | — |
| `get_trending_klipy` | `GET /klipy/trending-gifs` | fora do cliente de bot | sessionToken | — |
| `get_current_user_oauth2` | `GET /oauth2/@me` | fora do cliente de bot | oauth2Token | — |
| `list_user_oauth2_authorizations` | `GET /oauth2/@me/authorizations` | fora do cliente de bot | sessionToken | — |
| `bulk_delete_user_oauth2_authorizations` | `POST /oauth2/@me/authorizations/revoke` | fora do cliente de bot | sessionToken | — |
| `delete_user_oauth2_authorization` | `DELETE /oauth2/@me/authorizations/{application_id}` | fora do cliente de bot | sessionToken | — |
| `create_oauth_application` | `POST /oauth2/applications` | fora do cliente de bot | sessionToken | — |
| `get_oauth_applications_me` | `GET /oauth2/applications/@me` | bot | botToken, sessionToken | `$oauthApplications` |
| `get_oauth_application` | `GET /oauth2/applications/{id}` | fora do cliente de bot | sessionToken | — |
| `update_oauth_application` | `PATCH /oauth2/applications/{id}` | fora do cliente de bot | sessionToken | — |
| `delete_oauth_application` | `DELETE /oauth2/applications/{id}` | fora do cliente de bot | sessionToken | — |
| `update_bot_profile` | `PATCH /oauth2/applications/{id}/bot` | fora do cliente de bot | sessionToken | — |
| `reset_bot_token` | `POST /oauth2/applications/{id}/bot/reset-token` | fora do cliente de bot | sessionToken | — |
| `reset_client_secret` | `POST /oauth2/applications/{id}/client-secret/reset` | fora do cliente de bot | sessionToken | — |
| `get_public_application` | `GET /oauth2/applications/{id}/public` | public | sem esquema declarado | `$publicApplication` |
| `provide_oauth2_consent` | `POST /oauth2/authorize/consent` | fora do cliente de bot | sessionToken | — |
| `introspect_oauth2_token` | `POST /oauth2/introspect` | fora do cliente de bot | sem esquema declarado | — |
| `exchange_oauth2_token` | `POST /oauth2/token` | fora do cliente de bot | sem esquema declarado | — |
| `revoke_oauth2_token` | `POST /oauth2/token/revoke` | fora do cliente de bot | sem esquema declarado | — |
| `get_oauth2_userinfo` | `GET /oauth2/userinfo` | fora do cliente de bot | oauth2Token | — |
| `get_operator_pass_certificate` | `GET /operator-pass/certificates/{token}` | fora do cliente de bot | sem esquema declarado | — |
| `get_operator_pass_certificate_pdf` | `GET /operator-pass/certificates/{token}/pdf` | fora do cliente de bot | sem esquema declarado | — |
| `create_operator_pass_checkout` | `POST /operator-pass/checkout` | fora do cliente de bot | sessionToken | — |
| `update_operator_pass_labs_greeting` | `PUT /operator-pass/labs-greeting` | fora do cliente de bot | sessionToken | — |
| `update_operator_pass_labs_operators` | `PUT /operator-pass/labs-operators` | fora do cliente de bot | sessionToken | — |
| `join_operator_pass_labs` | `POST /operator-pass/labs/join` | fora do cliente de bot | sessionToken | — |
| `get_operator_pass_listing` | `GET /operator-pass/listing` | fora do cliente de bot | sessionToken | — |
| `update_operator_pass_listing` | `PUT /operator-pass/listing` | fora do cliente de bot | sessionToken | — |
| `get_operator_pass_offer` | `GET /operator-pass/offers/{offer_id}` | fora do cliente de bot | sessionToken | — |
| `withdraw_operator_pass_offer` | `DELETE /operator-pass/offers/{offer_id}` | fora do cliente de bot | sessionToken | — |
| `accept_operator_pass_offer` | `POST /operator-pass/offers/{offer_id}/accept` | fora do cliente de bot | sessionToken | — |
| `decline_operator_pass_offer` | `POST /operator-pass/offers/{offer_id}/decline` | fora do cliente de bot | sessionToken | — |
| `list_operator_passes` | `GET /operator-pass/passes` | fora do cliente de bot | sessionToken | — |
| `reset_operator_pass_certificate_link` | `POST /operator-pass/passes/{pass_id}/certificate-link/reset` | fora do cliente de bot | sessionToken | — |
| `create_operator_pass_offer` | `POST /operator-pass/passes/{pass_id}/offers` | fora do cliente de bot | sessionToken | — |
| `withdraw_operator_pass` | `POST /operator-pass/passes/{pass_id}/withdraw` | fora do cliente de bot | sessionToken | — |
| `list_operator_pass_purchases` | `GET /operator-pass/purchases` | fora do cliente de bot | sessionToken | — |
| `withdraw_operator_pass_purchase` | `POST /operator-pass/purchases/{purchase_id}/withdraw` | fora do cliente de bot | sessionToken | — |
| `get_operator_pass_latest_release` | `GET /operator-pass/releases/latest` | public | sem esquema declarado | `$operatorPassRelease` |
| `get_operator_pass_state` | `GET /operator-pass/state` | public | sem esquema declarado | `$operatorPassState` |
| `turn_on_operator_pass_visionary` | `POST /operator-pass/visionary/turn-on` | fora do cliente de bot | sessionToken | — |
| `get_operator_pass_wall` | `GET /operator-pass/wall` | public | sem esquema declarado | `$operatorPassWall` |
| `cancel_pending_subscription_change` | `POST /premium/cancel-pending-subscription-change` | fora do cliente de bot | sessionToken | — |
| `cancel_subscription` | `POST /premium/cancel-subscription` | fora do cliente de bot | sessionToken | — |
| `change_subscription_billing_cycle` | `POST /premium/change-subscription` | fora do cliente de bot | sessionToken | — |
| `get_current_subscription_price` | `GET /premium/current-subscription-price` | fora do cliente de bot | sessionToken | — |
| `create_customer_portal` | `POST /premium/customer-portal` | fora do cliente de bot | sessionToken | — |
| `end_premium_grace_period` | `POST /premium/grace/end` | fora do cliente de bot | sessionToken | — |
| `set_premium_perks_disabled` | `PATCH /premium/perks-disabled` | fora do cliente de bot | sessionToken | — |
| `get_price_ids` | `GET /premium/price-ids` | public | sem esquema declarado | `$premiumPrices` |
| `reactivate_subscription` | `POST /premium/reactivate-subscription` | fora do cliente de bot | sessionToken | — |
| `get_self_serve_refund_eligibility` | `GET /premium/refund-eligibility` | fora do cliente de bot | sessionToken | — |
| `self_serve_refund_latest_purchase` | `POST /premium/refund-latest` | fora do cliente de bot | sessionToken | — |
| `get_premium_state` | `GET /premium/state` | fora do cliente de bot | sessionToken | — |
| `get_store_billing_context` | `GET /premium/store` | fora do cliente de bot | sessionToken | — |
| `claim_app_store_transaction` | `POST /premium/store/app-store/transactions` | fora do cliente de bot | sessionToken | — |
| `claim_google_play_purchase` | `POST /premium/store/google-play/purchases` | fora do cliente de bot | sessionToken | — |
| `list_store_purchases` | `GET /premium/store/purchases` | fora do cliente de bot | sessionToken | — |
| `release_store_purchase` | `DELETE /premium/store/purchases/{purchase_id}` | fora do cliente de bot | sessionToken | — |
| `switch_subscription_to_list_price` | `POST /premium/switch-to-list-price` | fora do cliente de bot | sessionToken | — |
| `rejoin_visionary_guild` | `POST /premium/visionary/rejoin` | fora do cliente de bot | sessionToken | — |
| `list_plutonium_withdrawals` | `GET /premium/withdrawals` | fora do cliente de bot | sessionToken | — |
| `withdraw_plutonium_purchase` | `POST /premium/withdrawals/{purchase_id}` | fora do cliente de bot | sessionToken | — |
| `ack_read_states` | `POST /read-states/ack` | fora do cliente de bot | sessionToken | — |
| `ack_bulk_messages` | `POST /read-states/ack-bulk` | fora do cliente de bot | sessionToken | — |
| `create_dsa_report` | `POST /reports/dsa` | fora do cliente de bot | sem esquema declarado | — |
| `send_dsa_report_email` | `POST /reports/dsa/email/send` | fora do cliente de bot | sem esquema declarado | — |
| `verify_dsa_report_email` | `POST /reports/dsa/email/verify` | fora do cliente de bot | sem esquema declarado | — |
| `submit_guild_report_flow` | `POST /reports/flows/guild/submissions` | fora do cliente de bot | sessionToken | — |
| `submit_message_report_flow` | `POST /reports/flows/message/submissions` | fora do cliente de bot | sessionToken | — |
| `submit_user_report_flow` | `POST /reports/flows/user/submissions` | fora do cliente de bot | sessionToken | — |
| `get_report_flow` | `GET /reports/flows/{target_type}` | public | sem esquema declarado | `$reportFlow` |
| `search_messages` | `POST /search/messages` | bot | botToken, sessionToken | `$searchMessagesAdvanced` |
| `download_admin_signed_file` | `GET /signed-downloads/{filename}` | fora do cliente de bot | sem esquema declarado | — |
| `list_default_soundboard_sounds` | `GET /soundboard-default-sounds` | bot | botToken, sessionToken | `$soundboard` |
| `get_soundboard_sound_guild` | `GET /soundboard-sounds/{sound_id}/guild/{guild_id}` | bot | botToken, sessionToken | `$soundSource` |
| `create_stage_instance` | `POST /stage-instances` | bot | botToken, sessionToken | `$stageStart` |
| `get_stage_instance` | `GET /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageInfo` |
| `update_stage_instance` | `PATCH /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageTopic` |
| `delete_stage_instance` | `DELETE /stage-instances/{channel_id}` | bot | botToken, sessionToken | `$stageEnd` |
| `get_sticker_metadata` | `GET /stickers/{sticker_id}/metadata` | bot | botToken, sessionToken | `$stickerMetadata` |
| `get_sticker_source` | `GET /stickers/{sticker_id}/source` | bot | botToken, sessionToken | `$stickerSource` |
| `get_stream_preview` | `GET /streams/{stream_key}/preview` | fora do cliente de bot | sessionToken | — |
| `upload_stream_preview` | `POST /streams/{stream_key}/preview` | fora do cliente de bot | sessionToken | — |
| `delete_stream_preview` | `DELETE /streams/{stream_key}/preview` | fora do cliente de bot | sessionToken | — |
| `create_stream_preview_upload_url` | `POST /streams/{stream_key}/preview/upload-url` | fora do cliente de bot | sessionToken | — |
| `update_stream_region` | `PATCH /streams/{stream_key}/stream` | fora do cliente de bot | sessionToken | — |
| `create_gift_checkout_session` | `POST /stripe/checkout/gift` | fora do cliente de bot | sessionToken | — |
| `create_checkout_session` | `POST /stripe/checkout/subscription` | fora do cliente de bot | sessionToken | — |
| `process_stripe_webhook` | `POST /stripe/webhook` | fora do cliente de bot | sem esquema declarado | — |
| `get_featured_tenor` | `GET /tenor/featured` | fora do cliente de bot | sessionToken | — |
| `register_tenor_share` | `POST /tenor/register-share` | fora do cliente de bot | sessionToken | — |
| `search_tenor` | `GET /tenor/search` | fora do cliente de bot | sessionToken | — |
| `get_tenor_search_suggestions` | `GET /tenor/suggest` | fora do cliente de bot | sessionToken | — |
| `get_trending_tenor` | `GET /tenor/trending-gifs` | fora do cliente de bot | sessionToken | — |
| `debug_unfurl` | `POST /unfurl` | fora do cliente de bot | sessionToken | — |
| `get_current_user` | `GET /users/@me` | bot | botToken, oauth2Token, sessionToken | `$selfUser` |
| `update_current_user` | `PATCH /users/@me` | fora do cliente de bot | sessionToken | — |
| `remove_age_range` | `DELETE /users/@me/age-range` | fora do cliente de bot | sessionToken | — |
| `submit_age_range` | `POST /users/@me/age-range` | fora do cliente de bot | sessionToken | — |
| `submit_play_integrity_age_range` | `POST /users/@me/age-range/play-integrity` | fora do cliente de bot | sessionToken | — |
| `create_app_attest_challenge` | `POST /users/@me/app-attest/challenge` | fora do cliente de bot | sessionToken | — |
| `register_app_attest_key` | `POST /users/@me/app-attest/keys` | fora do cliente de bot | sessionToken | — |
| `list_user_applications` | `GET /users/@me/applications` | fora do cliente de bot | sessionToken | — |
| `create_attachment_token` | `POST /users/@me/attachment-token` | fora do cliente de bot | sessionToken | — |
| `forget_authorized_ips` | `DELETE /users/@me/authorized-ips` | fora do cliente de bot | sessionToken | — |
| `list_billing_documents` | `GET /users/@me/billing/documents` | fora do cliente de bot | sessionToken | — |
| `download_billing_document` | `GET /users/@me/billing/documents/{document_id}/pdf` | fora do cliente de bot | sessionToken | — |
| `list_private_channels` | `GET /users/@me/channels` | bot | botToken, sessionToken | só nativo |
| `create_private_channel` | `POST /users/@me/channels` | bot | botToken, sessionToken | `$createDM` |
| `preload_messages_for_channels_alt` | `POST /users/@me/channels/messages/preload` | bot | botToken, sessionToken | `$preloadMessages` |
| `pin_direct_message_channel` | `PUT /users/@me/channels/{channel_id}/pin` | bot | botToken, sessionToken | só nativo |
| `unpin_direct_message_channel` | `DELETE /users/@me/channels/{channel_id}/pin` | bot | botToken, sessionToken | só nativo |
| `claim_account` | `POST /users/@me/claim` | fora do cliente de bot | sessionToken | — |
| `list_connections` | `GET /users/@me/connections` | fora do cliente de bot | oauth2Token, sessionToken | — |
| `initiate_connection` | `POST /users/@me/connections` | fora do cliente de bot | sessionToken | — |
| `authorize_bluesky_connection` | `POST /users/@me/connections/bluesky/authorize` | fora do cliente de bot | sessionToken | — |
| `authorize_oauth_connection` | `POST /users/@me/connections/oauth/{provider_id}/authorize` | fora do cliente de bot | sessionToken | — |
| `reorder_connections` | `PATCH /users/@me/connections/reorder` | fora do cliente de bot | sessionToken | — |
| `verify_and_create_connection` | `POST /users/@me/connections/verify` | fora do cliente de bot | sessionToken | — |
| `update_connection` | `PATCH /users/@me/connections/{type}/{connection_id}` | fora do cliente de bot | sessionToken | — |
| `delete_connection` | `DELETE /users/@me/connections/{type}/{connection_id}` | fora do cliente de bot | sessionToken | — |
| `set_user_date_of_birth` | `PUT /users/@me/date-of-birth` | fora do cliente de bot | sessionToken | — |
| `skip_user_date_of_birth` | `POST /users/@me/date-of-birth/skip` | fora do cliente de bot | sessionToken | — |
| `delete_current_user_account` | `POST /users/@me/delete` | fora do cliente de bot | sessionToken | — |
| `disable_current_user_account` | `POST /users/@me/disable` | fora do cliente de bot | sessionToken | — |
| `apply_email_change` | `POST /users/@me/email-change/apply` | fora do cliente de bot | sessionToken | — |
| `request_bounced_email_replacement` | `POST /users/@me/email-change/bounced/request-new` | fora do cliente de bot | sessionToken | — |
| `resend_bounced_email_replacement_code` | `POST /users/@me/email-change/bounced/resend-new` | fora do cliente de bot | sessionToken | — |
| `verify_bounced_email_replacement` | `POST /users/@me/email-change/bounced/verify-new` | fora do cliente de bot | sessionToken | — |
| `request_new_email_address` | `POST /users/@me/email-change/request-new` | fora do cliente de bot | sessionToken | — |
| `resend_new_email_confirmation` | `POST /users/@me/email-change/resend-new` | fora do cliente de bot | sessionToken | — |
| `resend_original_email_confirmation` | `POST /users/@me/email-change/resend-original` | fora do cliente de bot | sessionToken | — |
| `start_email_change` | `POST /users/@me/email-change/start` | fora do cliente de bot | sessionToken | — |
| `verify_new_email_address` | `POST /users/@me/email-change/verify-new` | fora do cliente de bot | sessionToken | — |
| `verify_original_email_address` | `POST /users/@me/email-change/verify-original` | fora do cliente de bot | sessionToken | — |
| `confirm_email_verification` | `POST /users/@me/email-verification/confirm` | fora do cliente de bot | sessionToken | — |
| `send_email_verification_code` | `POST /users/@me/email-verification/send` | fora do cliente de bot | sessionToken | — |
| `set_entrance_sound_selection` | `PUT /users/@me/entrance-sound-selections` | fora do cliente de bot | sessionToken | — |
| `list_entrance_sounds` | `GET /users/@me/entrance-sounds` | fora do cliente de bot | sessionToken | — |
| `upload_entrance_sound` | `POST /users/@me/entrance-sounds` | fora do cliente de bot | sessionToken | — |
| `rename_entrance_sound` | `PATCH /users/@me/entrance-sounds/{sound_id}` | fora do cliente de bot | sessionToken | — |
| `delete_entrance_sound` | `DELETE /users/@me/entrance-sounds/{sound_id}` | fora do cliente de bot | sessionToken | — |
| `resolve_gif_urls` | `POST /users/@me/favorite-gifs/resolve` | fora do cliente de bot | sessionToken | — |
| `list_favorite_items` | `GET /users/@me/favorites` | fora do cliente de bot | sessionToken | — |
| `favorite_item` | `POST /users/@me/favorites` | fora do cliente de bot | sessionToken | — |
| `boot_favorite_items` | `GET /users/@me/favorites/boot` | fora do cliente de bot | sessionToken | — |
| `bulk_unfavorite_items` | `POST /users/@me/favorites/bulk-delete` | fora do cliente de bot | sessionToken | — |
| `search_favorite_items` | `GET /users/@me/favorites/search` | fora do cliente de bot | sessionToken | — |
| `get_favorites_state` | `GET /users/@me/favorites/state` | fora do cliente de bot | sessionToken | — |
| `upload_favorite_item` | `POST /users/@me/favorites/upload` | fora do cliente de bot | sessionToken | — |
| `get_favorite_item` | `GET /users/@me/favorites/{item_id}` | fora do cliente de bot | sessionToken | — |
| `update_favorite_item` | `PATCH /users/@me/favorites/{item_id}` | fora do cliente de bot | sessionToken | — |
| `unfavorite_item` | `DELETE /users/@me/favorites/{item_id}` | fora do cliente de bot | sessionToken | — |
| `restore_favorite_file` | `PUT /users/@me/favorites/{item_id}/file` | fora do cliente de bot | sessionToken | — |
| `list_user_gifts` | `GET /users/@me/gifts` | fora do cliente de bot | sessionToken | — |
| `create_user_gift_links` | `POST /users/@me/gifts/links` | fora do cliente de bot | sessionToken | — |
| `update_user_gift_claim_rules` | `PATCH /users/@me/gifts/{code}` | fora do cliente de bot | sessionToken | — |
| `create_user_gift_link` | `POST /users/@me/gifts/{code}/link` | fora do cliente de bot | sessionToken | — |
| `delete_user_gift_link` | `DELETE /users/@me/gifts/{code}/link` | fora do cliente de bot | sessionToken | — |
| `list_my_guild_visits` | `GET /users/@me/guild-visits` | fora do cliente de bot | sessionToken | — |
| `leave_guild_visit` | `DELETE /users/@me/guild-visits/{guild_id}` | fora do cliente de bot | sessionToken | — |
| `join_visited_guild` | `POST /users/@me/guild-visits/{guild_id}/join` | fora do cliente de bot | sessionToken | — |
| `list_guilds` | `GET /users/@me/guilds` | bot | botToken, oauth2Token, sessionToken | `$selfGuilds` |
| `update_dm_notification_settings` | `PATCH /users/@me/guilds/@me/settings` | fora do cliente de bot | sessionToken | — |
| `leave_guild` | `DELETE /users/@me/guilds/{guild_id}` | bot | botToken, sessionToken | `$leaveGuild` |
| `bulk_delete_my_messages_in_guild` | `POST /users/@me/guilds/{guild_id}/messages/bulk-delete-mine` | bot | botToken, sessionToken | `$deleteMyMessages` |
| `update_guild_settings_for_user` | `PATCH /users/@me/guilds/{guild_id}/settings` | fora do cliente de bot | sessionToken | — |
| `request_data_harvest` | `POST /users/@me/harvest` | fora do cliente de bot | sessionToken | — |
| `request_filtered_data_harvest` | `POST /users/@me/harvest/filtered` | fora do cliente de bot | sessionToken | — |
| `get_latest_data_harvest` | `GET /users/@me/harvest/latest` | fora do cliente de bot | sessionToken | — |
| `get_data_harvest_status` | `GET /users/@me/harvest/{harvest_id}` | fora do cliente de bot | sessionToken | — |
| `get_data_harvest_download_url` | `GET /users/@me/harvest/{harvest_id}/download` | fora do cliente de bot | sessionToken | — |
| `list_legacy_sounds` | `GET /users/@me/legacy-sounds` | fora do cliente de bot | sessionToken | — |
| `delete_legacy_sound` | `DELETE /users/@me/legacy-sounds/{sound_id}` | fora do cliente de bot | sessionToken | — |
| `list_favorite_memes` | `GET /users/@me/memes` | fora do cliente de bot | sessionToken | — |
| `create_meme_from_url` | `POST /users/@me/memes` | fora do cliente de bot | sessionToken | — |
| `get_favorite_meme` | `GET /users/@me/memes/{meme_id}` | fora do cliente de bot | sessionToken | — |
| `update_favorite_meme` | `PATCH /users/@me/memes/{meme_id}` | fora do cliente de bot | sessionToken | — |
| `delete_favorite_meme` | `DELETE /users/@me/memes/{meme_id}` | fora do cliente de bot | sessionToken | — |
| `list_mentions_for_current_user` | `GET /users/@me/mentions` | fora do cliente de bot | sessionToken | — |
| `mark_mentions_read` | `POST /users/@me/mentions/read` | fora do cliente de bot | sessionToken | — |
| `delete_mention` | `DELETE /users/@me/mentions/{message_id}` | fora do cliente de bot | sessionToken | — |
| `bulk_delete_my_messages` | `POST /users/@me/messages/bulk-delete-mine` | fora do cliente de bot | sessionToken | — |
| `request_bulk_message_deletion` | `POST /users/@me/messages/delete` | fora do cliente de bot | sessionToken | — |
| `cancel_bulk_message_deletion` | `DELETE /users/@me/messages/delete` | fora do cliente de bot | sessionToken | — |
| `get_backup_codes_mfa` | `POST /users/@me/mfa/backup-codes` | fora do cliente de bot | sessionToken | — |
| `start_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge` | fora do cliente de bot | sessionToken | — |
| `regenerate_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/regenerate` | fora do cliente de bot | sessionToken | — |
| `resend_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/resend` | fora do cliente de bot | sessionToken | — |
| `verify_backup_codes_challenge` | `POST /users/@me/mfa/backup-codes/challenge/verify` | fora do cliente de bot | sessionToken | — |
| `disable_totp_mfa` | `POST /users/@me/mfa/totp/disable` | fora do cliente de bot | sessionToken | — |
| `enable_totp_mfa` | `POST /users/@me/mfa/totp/enable` | fora do cliente de bot | sessionToken | — |
| `list_webauthn_credentials` | `GET /users/@me/mfa/webauthn/credentials` | fora do cliente de bot | sessionToken | — |
| `register_webauthn_credential` | `POST /users/@me/mfa/webauthn/credentials` | fora do cliente de bot | sessionToken | — |
| `get_webauthn_registration_options` | `POST /users/@me/mfa/webauthn/credentials/registration-options` | fora do cliente de bot | sessionToken | — |
| `update_webauthn_credential` | `PATCH /users/@me/mfa/webauthn/credentials/{credential_id}` | fora do cliente de bot | sessionToken | — |
| `delete_webauthn_credential` | `DELETE /users/@me/mfa/webauthn/credentials/{credential_id}` | fora do cliente de bot | sessionToken | — |
| `get_webauthn_migration` | `GET /users/@me/mfa/webauthn/migration` | fora do cliente de bot | sessionToken | — |
| `complete_webauthn_migration` | `POST /users/@me/mfa/webauthn/migration` | fora do cliente de bot | sessionToken | — |
| `get_webauthn_migration_registration_options` | `POST /users/@me/mfa/webauthn/migration/registration-options` | fora do cliente de bot | sessionToken | — |
| `set_webauthn_two_factor` | `PUT /users/@me/mfa/webauthn/two-factor` | fora do cliente de bot | sessionToken | — |
| `register_mobile_push_device` | `POST /users/@me/mobile-devices` | fora do cliente de bot | sessionToken | — |
| `list_mobile_push_devices` | `GET /users/@me/mobile-devices` | fora do cliente de bot | sessionToken | — |
| `unregister_mobile_push_device` | `POST /users/@me/mobile-devices/unregister` | fora do cliente de bot | sessionToken | — |
| `delete_mobile_push_device` | `DELETE /users/@me/mobile-devices/{device_id}` | fora do cliente de bot | sessionToken | — |
| `list_current_user_notes` | `GET /users/@me/notes` | fora do cliente de bot | sessionToken | — |
| `get_note_on_user` | `GET /users/@me/notes/{target_id}` | fora do cliente de bot | sessionToken | — |
| `set_note_on_user` | `PUT /users/@me/notes/{target_id}` | fora do cliente de bot | sessionToken | — |
| `start_passkey_bridge_sudo` | `POST /users/@me/passkey-bridge` | fora do cliente de bot | sessionToken | — |
| `redeem_passkey_bridge_sudo` | `POST /users/@me/passkey-bridge/{ceremony_id}/redeem` | fora do cliente de bot | sessionToken | — |
| `update_current_user_password` | `POST /users/@me/password` | fora do cliente de bot | sessionToken | — |
| `complete_password_change` | `POST /users/@me/password-change/complete` | fora do cliente de bot | sessionToken | — |
| `resend_password_change_code` | `POST /users/@me/password-change/resend` | fora do cliente de bot | sessionToken | — |
| `start_password_change` | `POST /users/@me/password-change/start` | fora do cliente de bot | sessionToken | — |
| `verify_password_change_code` | `POST /users/@me/password-change/verify` | fora do cliente de bot | sessionToken | — |
| `create_play_integrity_challenge` | `POST /users/@me/play-integrity/challenge` | fora do cliente de bot | sessionToken | — |
| `preload_messages_for_channels` | `POST /users/@me/preload-messages` | bot | botToken, sessionToken | `$preloadMessages` |
| `reset_current_user_premium_state` | `POST /users/@me/premium/reset` | fora do cliente de bot | sessionToken | — |
| `preview_profile_badges` | `POST /users/@me/profile-badges/preview` | fora do cliente de bot | sessionToken | — |
| `rotate_push_subscription` | `POST /users/@me/push/rotate` | fora do cliente de bot | sessionToken | — |
| `subscribe_to_push_notifications` | `POST /users/@me/push/subscribe` | fora do cliente de bot | sessionToken | — |
| `list_push_subscriptions` | `GET /users/@me/push/subscriptions` | fora do cliente de bot | sessionToken | — |
| `unsubscribe_from_push_notifications` | `DELETE /users/@me/push/subscriptions/{subscription_id}` | fora do cliente de bot | sessionToken | — |
| `get_recovery_kit_status` | `GET /users/@me/recovery-kit` | fora do cliente de bot | sessionToken | — |
| `create_recovery_kit` | `POST /users/@me/recovery-kit` | fora do cliente de bot | sessionToken | — |
| `list_user_relationships` | `GET /users/@me/relationships` | fora do cliente de bot | sessionToken | — |
| `send_friend_request_by_tag` | `POST /users/@me/relationships` | fora do cliente de bot | sessionToken | — |
| `bulk_ignore_friend_requests` | `POST /users/@me/relationships/bulk-ignore` | fora do cliente de bot | sessionToken | — |
| `send_friend_request` | `POST /users/@me/relationships/{user_id}` | fora do cliente de bot | sessionToken | — |
| `accept_or_update_friend_request` | `PUT /users/@me/relationships/{user_id}` | fora do cliente de bot | sessionToken | — |
| `remove_relationship` | `DELETE /users/@me/relationships/{user_id}` | fora do cliente de bot | sessionToken | — |
| `update_relationship_nickname` | `PATCH /users/@me/relationships/{user_id}` | fora do cliente de bot | sessionToken | — |
| `list_saved_messages` | `GET /users/@me/saved-messages` | fora do cliente de bot | sessionToken | — |
| `save_message` | `POST /users/@me/saved-messages` | fora do cliente de bot | sessionToken | — |
| `unsave_message` | `DELETE /users/@me/saved-messages/{message_id}` | fora do cliente de bot | sessionToken | — |
| `get_current_user_settings` | `GET /users/@me/settings` | fora do cliente de bot | sessionToken | — |
| `update_current_user_settings` | `PATCH /users/@me/settings` | fora do cliente de bot | sessionToken | — |
| `update_voice_activity_sharing_default` | `PUT /users/@me/settings/voice-activity-sharing` | fora do cliente de bot | sessionToken | — |
| `unlink_sso` | `DELETE /users/@me/sso` | fora do cliente de bot | sessionToken | — |
| `start_sso_link` | `POST /users/@me/sso/link/start` | fora do cliente de bot | sessionToken | — |
| `send_sudo_email_code` | `POST /users/@me/sudo/email-code` | fora do cliente de bot | sessionToken | — |
| `list_sudo_mfa_methods` | `GET /users/@me/sudo/mfa-methods` | fora do cliente de bot | sessionToken | — |
| `get_sudo_webauthn_authentication_options` | `POST /users/@me/sudo/webauthn/authentication-options` | fora do cliente de bot | sessionToken | — |
| `accept_updated_terms` | `POST /users/@me/terms-acceptance` | fora do cliente de bot | sessionToken | — |
| `create_theme` | `POST /users/@me/themes` | fora do cliente de bot | sessionToken | — |
| `check_username_tag_availability` | `GET /users/check-tag` | bot | botToken, sessionToken | `$usernameTagAvailable` |
| `get_user_profile` | `GET /users/{target_id}/profile` | bot | botToken, sessionToken | `$userProfile` |
| `get_user_by_id` | `GET /users/{user_id}` | bot | botToken, sessionToken | `$user` |
| `play_entrance_sound` | `POST /voice/channels/{channel_id}/entrance-sound` | fora do cliente de bot | sessionToken | — |
| `create_voice_fluxer_voice_outcome_report` | `POST /voice/fluxer-voice/outcome-reports` | bot | botToken, sessionToken | só nativo |
| `create_voice_fluxer_voice_server_check` | `POST /voice/fluxer-voice/server-checks` | bot | botToken, sessionToken | só nativo |
| `create_voice_join` | `POST /voice/join` | fora do cliente de bot | sem esquema declarado | — |
| `preview_voice_join` | `POST /voice/join/preview` | fora do cliente de bot | sem esquema declarado | — |
| `get_voice_node` | `GET /voice/node` | fora do cliente de bot | sem esquema declarado | — |
| `update_voice_node` | `PATCH /voice/node` | fora do cliente de bot | sem esquema declarado | — |
| `delete_voice_node` | `DELETE /voice/node` | fora do cliente de bot | sem esquema declarado | — |
| `create_voice_p2p_connection_reports` | `POST /voice/p2p/connection-reports` | fora do cliente de bot | sessionToken | — |
| `publish_voice_public_key` | `PUT /voice/public-keys` | fora do cliente de bot | sessionToken | — |
| `match_voice_public_key` | `POST /voice/{user_id}/match-public-key` | fora do cliente de bot | sessionToken | — |
| `get_webhook` | `GET /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$webhookInfo` |
| `update_webhook` | `PATCH /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$editWebhook` |
| `delete_webhook` | `DELETE /webhooks/{webhook_id}` | bot | botToken, sessionToken | `$deleteWebhook` |
| `get_webhook_with_token` | `GET /webhooks/{webhook_id}/{token}` | webhook | sem esquema declarado | só nativo |
| `update_webhook_with_token` | `PATCH /webhooks/{webhook_id}/{token}` | webhook | sem esquema declarado | `$editWebhook` |
| `delete_webhook_with_token` | `DELETE /webhooks/{webhook_id}/{token}` | webhook | sem esquema declarado | `$deleteWebhook` |
| `execute_webhook` | `POST /webhooks/{webhook_id}/{token}` | webhook | sem esquema declarado | `$sendWebhook` |
| `execute_github_webhook` | `POST /webhooks/{webhook_id}/{token}/github` | webhook | sem esquema declarado | só nativo |
| `execute_instatus_webhook` | `POST /webhooks/{webhook_id}/{token}/instatus` | webhook | sem esquema declarado | só nativo |
| `execute_libredesk_webhook` | `POST /webhooks/{webhook_id}/{token}/libredesk` | webhook | sem esquema declarado | só nativo |
| `get_webhook_message` | `GET /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | sem esquema declarado | `$fetchWebhookMessage` |
| `edit_webhook_message` | `PATCH /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | sem esquema declarado | `$editWebhookMessage` |
| `delete_webhook_message` | `DELETE /webhooks/{webhook_id}/{token}/messages/{message_id}` | webhook | sem esquema declarado | `$deleteWebhookMessage` |
| `execute_slack_webhook` | `POST /webhooks/{webhook_id}/{token}/slack` | webhook | sem esquema declarado | só nativo |
