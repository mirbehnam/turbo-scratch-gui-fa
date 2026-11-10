import {localizeDownloadedItem, downloadedFirst} from '../lib/downloaded-item-name';
import {
    downloadedTag, loadDownloadedSprites, addDownloadedSprite
} from '../lib/downloaded-sprites';
import log from '../lib/log';
import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import {injectIntl, intlShape, defineMessages} from 'react-intl';
import VM from 'scratch-vm';

import {getSpriteLibrary} from '../lib/libraries/tw-async-libraries';
import randomizeSpritePosition from '../lib/randomize-sprite-position';
import spriteTags from '../lib/libraries/sprite-tags';

import LibraryComponent from '../components/library/library.jsx';
import translateLibraryName from '../lib/libraries/translate-library-name.js';

const messages = defineMessages({
    downloadFailed: {
        id: 'gui.spriteLibrary.downloadFailed',
        defaultMessage: 'This downloaded sprite could not be opened.',
        description: 'Error when a downloaded sprite file cannot be loaded'
    },
    libraryTitle: {
        defaultMessage: 'Choose a Sprite',
        description: 'Heading for the sprite library',
        id: 'gui.spriteLibrary.chooseASprite'
    }
});

class SpriteLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleItemSelect'
        ]);
        this.state = {
            downloaded: [],
            data: getSpriteLibrary()
        };
    }
    componentDidMount () {
        this.mounted = true;
        loadDownloadedSprites().then(downloaded => {
            if (this.mounted) this.setState({downloaded});
        })
            .catch(error => log.warn('SpriteLibrary: cannot load downloaded catalog', error));
        if (this.state.data.then) {
            this.state.data.then(data => this.setState({
                data
            }));
        }
    }
    componentWillUnmount () {
        this.mounted = false;
    }
    handleItemSelect (item) {
        if (item.downloadedSpriteUrl) {
            addDownloadedSprite(this.props.vm, item).then(() => this.props.onActivateBlocksTab())
                .catch(error => {
                    log.warn('SpriteLibrary: cannot add downloaded sprite', item.downloadedSpriteUrl, error);
                    alert(this.props.intl.formatMessage(messages.downloadFailed)); // eslint-disable-line no-alert
                });
            return;
        }
        // Randomize position of library sprite
        const localizedItem = {...item, name: translateLibraryName('sprites', item.name, this.props.intl.locale)};
        randomizeSpritePosition(localizedItem);
        this.props.vm.addSprite(JSON.stringify(localizedItem)).then(() => {
            this.props.onActivateBlocksTab();
        });
    }
    render () {
        return (
            <LibraryComponent
                libraryType="sprites"
                data={this.state.data.then ? null : downloadedFirst([...this.state.data,
                    ...this.state.downloaded.map(item =>
                    localizeDownloadedItem(item, this.props.intl.locale))])}
                id="spriteLibrary"
                tags={this.state.downloaded.length ? [downloadedTag, ...spriteTags] : spriteTags}
                title={this.props.intl.formatMessage(messages.libraryTitle)}
                removedTrademarks
                onItemSelected={this.handleItemSelect}
                onRequestClose={this.props.onRequestClose}
            />
        );
    }
}

SpriteLibrary.propTypes = {
    intl: intlShape.isRequired,
    onActivateBlocksTab: PropTypes.func.isRequired,
    onRequestClose: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default injectIntl(SpriteLibrary);
