import { ItemListStateActions } from '/@/renderer/components/item-list/helpers/item-list-state';
import { usePlayerStoreBase } from '/@/renderer/store';
import {
    Album,
    AlbumArtist,
    Artist,
    LibraryItem,
    Playlist,
    Song,
} from '/@/shared/types/domain-types';
import { Play, PlayerRepeat } from '/@/shared/types/types';

type PlayableArtistItem = AlbumArtist | Artist;

interface PlayerQueueByDataActions {
    addToQueueByData: (data: Song[], type: Play, playSongId?: string) => void;
}

interface PlayerQueueByFetchActions {
    addToQueueByFetch: (
        serverId: string,
        ids: string[],
        itemType: LibraryItem,
        playType: Play,
    ) => void;
}

export const isSingleSongPlay = (playType: Play, playSongAndRest: boolean) =>
    !playSongAndRest ||
    playType === Play.NEXT ||
    playType === Play.LAST ||
    playType === Play.NEXT_SHUFFLE ||
    playType === Play.LAST_SHUFFLE;

export const playSongFromItemListControl = ({
    index,
    internalState,
    item,
    meta,
    player,
}: {
    index?: number;
    internalState?: ItemListStateActions;
    item: Song;
    meta?: Record<string, unknown>;
    player: PlayerQueueByDataActions;
}) => {
    const playType = (meta?.playType as Play) || Play.NOW;
    // With repeat on, queue only the clicked song so the loop stays on it instead of the whole list
    const singleSongOnly =
        meta?.singleSongOnly === true ||
        usePlayerStoreBase.getState().player.repeat !== PlayerRepeat.NONE;

    if (singleSongOnly) {
        player.addToQueueByData([item], playType, item.id);
        return;
    }

    const items = internalState?.getData() as Song[];

    if (index !== undefined && items) {
        player.addToQueueByData(items, playType, item.id);
    }
};

export const playAlbumFromItemListControl = ({
    album,
    meta,
    player,
}: {
    album: Album;
    meta?: Record<string, unknown>;
    player: PlayerQueueByFetchActions;
}) => {
    const playType = (meta?.playType as Play) || Play.NOW;
    player.addToQueueByFetch(album._serverId, [album.id], LibraryItem.ALBUM, playType);
};

export const playArtistFromItemListControl = ({
    artist,
    itemType,
    meta,
    player,
}: {
    artist: PlayableArtistItem;
    itemType: LibraryItem.ALBUM_ARTIST | LibraryItem.ARTIST;
    meta?: Record<string, unknown>;
    player: PlayerQueueByFetchActions;
}) => {
    const playType = (meta?.playType as Play) || Play.NOW;
    player.addToQueueByFetch(artist._serverId, [artist.id], itemType, playType);
};

export const playPlaylistFromItemListControl = ({
    meta,
    player,
    playlist,
}: {
    meta?: Record<string, unknown>;
    player: PlayerQueueByFetchActions;
    playlist: Playlist;
}) => {
    const playType = (meta?.playType as Play) || Play.NOW;
    player.addToQueueByFetch(playlist._serverId, [playlist.id], LibraryItem.PLAYLIST, playType);
};
