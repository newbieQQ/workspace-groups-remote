/** https://, ssh:// or scp-style Git remote that carries an owner/repo path. */
export declare const GIT_URL_SHAPE: RegExp;
/** Last path segment of a Git remote, without the `.git` suffix. */
export declare function gitRepoName(url: string): string;
/**
 * Clone `url` into a new `<parent>/<repo name>` directory and return the path
 * the workspace gets. A local parent goes through the plugin's own host route
 * (`git clone` without a shell); a cloud parent is cloned on the remote through
 * the SSH plugin and registered there, so the clone is a real remote workspace.
 * @param parent - folder the user picked (local directory or cloud mirror root).
 * @param url - Git remote to clone.
 * @param remoteBase - remote mirror base from the folders snapshot.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function cloneWorkspaceRepository(parent: string, url: string, remoteBase: string | null, fetchImpl?: typeof fetch): Promise<{
    path: string;
    remote: boolean;
}>;
