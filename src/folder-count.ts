// Adapted from file-explorer-note-count by Ozan Tellioglu (MIT)
// https://github.com/ozntel/file-explorer-note-count

import './styles/folder-count.css';

import FolderCountPlugin from 'main';
import { AbstractFileFilter, getParentPath, isFolder, isParent, iterateItems, withSubfolderClass } from 'misc';
import { AFItem, FolderItem, TFolder } from 'obsidian';

const countFolderChildren = (folder: TFolder, filter: AbstractFileFilter): number => {
    let count = 0;
    for (const af of folder.children) {
        if (filter(af)) count++;
        if (af instanceof TFolder) count += countFolderChildren(af, filter);
    }
    return count;
};

/** Match a folder path against a single pattern.
 *  - "a/b"    exact match
 *  - "a/b/*"  direct children of a/b
 *  - "a/b/**" all descendants of a/b at any depth
 */
const matchesPattern = (folderPath: string, pattern: string): boolean => {
    if (pattern.endsWith('/**')) {
        const prefix = pattern.slice(0, -3);
        return folderPath === prefix || folderPath.startsWith(prefix + '/');
    }
    if (pattern.endsWith('/*')) {
        const prefix = pattern.slice(0, -2);
        const lastSlash = folderPath.lastIndexOf('/');
        const parent = lastSlash >= 0 ? folderPath.slice(0, lastSlash) : '';
        return parent === prefix;
    }
    return folderPath === pattern;
};

/** Returns true if this folder path should display a count badge. */
const shouldShowCount = (folderPath: string, includedFolders: string[]): boolean => {
    if (includedFolders.length === 0) return true;
    return includedFolders.some((pattern) => matchesPattern(folderPath, pattern));
};

const filterParent = (pathList: string[]): Set<string> => {
    const list = Array.from(pathList);
    list.sort();
    for (let i = 0; i < list.length; i++) {
        if (i < list.length - 1 && (list[i] === list[i + 1] || isParent(list[i], list[i + 1]))) {
            list.shift();
            i--;
        }
    }
    return new Set(list);
};

const getAllParents = (path: string, set: Set<string>): void => {
    let parent = getParentPath(path);
    while (parent && !set.has(parent)) {
        set.add(parent);
        parent = getParentPath(parent);
    }
};

export const updateCount = (targetList: string[], plugin: FolderCountPlugin): void => {
    const set = filterParent(targetList);
    for (const path of targetList) {
        getAllParents(path, set);
    }
    const { fileExplorer, fileFilter, settings } = plugin;
    if (!fileExplorer) {
        console.error('fileExplorer missing');
        return;
    }
    for (const path of set) {
        if (!fileExplorer.fileItems[path]) continue;
        setCount(fileExplorer.fileItems[path] as FolderItem, fileFilter, settings.includedFolders);
    }
    targetList.length = 0;
};

export const setupCount = (plugin: FolderCountPlugin, revert = false): void => {
    if (!plugin.fileExplorer) throw new Error('fileExplorer not found');
    iterateItems(plugin.fileExplorer.fileItems, (item: AFItem) => {
        if (!isFolder(item)) return;
        if (revert) removeCount(item);
        else setCount(item, plugin.fileFilter, plugin.settings.includedFolders);
    });
};

export const setCount = (item: FolderItem, filter: AbstractFileFilter, includedFolders: string[]): void => {
    const hasSubfolders = Array.isArray(item.file.children) && item.file.children.some((af) => af instanceof TFolder);
    item.selfEl.toggleClass(withSubfolderClass, hasSubfolders);

    if (shouldShowCount(item.file.path, includedFolders)) {
        const count = countFolderChildren(item.file, filter);
        item.selfEl.dataset['count'] = count.toString();
    } else {
        delete item.selfEl.dataset['count'];
    }
};

const removeCount = (item: FolderItem): void => {
    delete item.selfEl.dataset['count'];
    item.selfEl.removeClass(withSubfolderClass);
};
