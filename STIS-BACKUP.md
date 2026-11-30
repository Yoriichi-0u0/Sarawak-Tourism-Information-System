# STIS backup · 30 November 2026

This branch indexes the encrypted Mac backup for the Sarawak Tourism Information System. The public application baseline is commit `e127404790635cd7e8e9cba8f75f6c7fa1b089fd`.

| Archive | Contents |
| --- | --- |
| `STIS-Workspaces.tar.gz.enc` | Application checkout, Git metadata, local runtime files, and the linked design-preview worktree |
| `STIS-Video-Project.tar.gz.enc` | Editable Remotion project, Git metadata, footage, audio, captions, and scripts |
| `STIS-Video-Earlier-Renders.tar.gz.enc` | Four earlier MP4 renders and the other files in the project's output directory |
| `STIS-AS03-video-r5.mp4.enc` | Final presentation MP4 |
| `STIS-Word-Review-Copies.tar.gz.enc` | Three local Word review folders |
| `STIS-Previously-Trashed-Inputs.tar.gz.enc` | Earlier diagram drafts and recording takes already in Trash at the time of backup |

The three project archives omit installed `node_modules` directories. The project's lockfiles can be used with `npm ci` to reinstall dependencies.

## Restore

Download the encrypted assets from the repository's `stis-local-2026-11-30` release and copy `STIS-BACKUP-SHA256SUMS` from this branch into the download directory. Run the following commands there. The recovery key is stored in macOS Keychain under the name `STIS GitHub backup 2026-11-30`.

```sh
shasum -a 256 -c STIS-BACKUP-SHA256SUMS

umask 077
stis_recovery_dir=$(mktemp -d)
security find-generic-password -a "$(id -un)" \
  -s "STIS GitHub backup 2026-11-30" -w > "$stis_recovery_dir/key"
test -s "$stis_recovery_dir/key"

openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 \
  -pass "file:$stis_recovery_dir/key" \
  -in STIS-Video-Project.tar.gz.enc -out STIS-Video-Project.tar.gz

mkdir -p restored-video
tar -xzf STIS-Video-Project.tar.gz -C restored-video
```

Use the same OpenSSL options to decrypt each other asset. The final presentation decrypts directly to an MP4. Extract the earlier-render archive into the restored video project and put the final MP4 in that project's `out` directory. Extract the application checkout and linked preview together. If restoring to a different location, run `git worktree repair` from the restored application checkout with the restored preview path as its argument. Protect the decrypted workspace archive and its extracted credentials as you would the original files.
