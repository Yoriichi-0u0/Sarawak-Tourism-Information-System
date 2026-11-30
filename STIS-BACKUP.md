# STIS backup · 30 November 2026

This branch indexes the encrypted Mac backup for the Sarawak Tourism Information System. The public application baseline is commit `e127404790635cd7e8e9cba8f75f6c7fa1b089fd`.

| Archive | Contents |
| --- | --- |
| `STIS-Workspaces.tar.gz.enc` | Application checkout, Git metadata, local runtime files, and the linked design-preview worktree |
| `STIS-Video-Project-Git.tar.zst.enc` | Remotion repository and untracked audio working files. The Git checkout restores the editable sources, footage, audio, captions, and scripts. |
| `STIS-Video-Earlier-Renders.tar.zst.enc` | Four earlier MP4 renders and the other files in the project's output directory |
| `STIS-AS03-video-r5.mp4.enc` | Final presentation MP4 |
| `STIS-Word-Review-Copies.tar.zst.enc` | Three local Word review folders |
| `STIS-Previously-Trashed-Inputs.tar.gz.enc` | Earlier diagram drafts and recording takes already in Trash at the time of backup |

The three project archives omit installed `node_modules` directories. The project's lockfiles can be used with `npm ci` to reinstall dependencies.

## Restore

Download the encrypted assets from the repository's `stis-local-2026-11-30` release and copy `STIS-BACKUP-SHA256SUMS` from this branch into the download directory. Run the following commands there with OpenSSL and Zstandard available. The recovery key is stored in macOS Keychain under the name `STIS GitHub backup 2026-11-30`.

```sh
shasum -a 256 -c STIS-BACKUP-SHA256SUMS

umask 077
stis_recovery_dir=$(mktemp -d)
security find-generic-password -a "$(id -un)" \
  -s "STIS GitHub backup 2026-11-30" -w > "$stis_recovery_dir/key"
test -s "$stis_recovery_dir/key"

set -o pipefail
stis_decrypt() {
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 \
    -pass "file:$stis_recovery_dir/key" -in "$1"
}
mkdir -p restored-video
stis_decrypt STIS-Video-Project-Git.tar.zst.enc \
  | zstd -dq --long=28 -c | tar -xf - -C restored-video
git -C restored-video/stis-as03-video --no-optional-locks restore --source=HEAD --worktree -- .

stis_decrypt STIS-Video-Earlier-Renders.tar.zst.enc \
  | zstd -dq --long=28 -c | tar -xf - -C restored-video/stis-as03-video
stis_decrypt STIS-AS03-video-r5.mp4.enc \
  > restored-video/stis-as03-video/out/STIS-AS03-video-r5.mp4
```

To extract the Word review folders, pipe the decrypted `.tar.zst.enc` asset through `zstd -dq --long=28 -c | tar -xf -` in the restore directory. Use `tar -xzf -` directly on the decrypted `.tar.gz.enc` assets. Extract the application checkout and linked preview together. If restoring to a different location, run `git worktree repair` from the restored application checkout with the restored preview path as its argument. Protect the decrypted workspace archive and its extracted credentials as you would the original files.
