import {localizeDownloadedItem, downloadedFirst} from '../lib/downloaded-item-name';
import {loadDownloadedMedia, addDownloadedMedia} from '../lib/downloaded-media';
import {downloadedTag} from '../lib/downloaded-sprites';
import log from '../lib/log';
import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import VM from 'scratch-vm';

import {getBackdropLibrary} from '../lib/libraries/tw-async-libraries';
import backdropTags from '../lib/libraries/backdrop-tags';
import LibraryComponent from '../components/library/library.jsx';
import translateLibraryName from '../lib/libraries/translate-library-name.js';

const messages = defineMessages({
    libraryTitle: {
        defaultMessage: 'Choose a Backdrop',
        description: 'Heading for the backdrop library',
        id: 'gui.costumeLibrary.chooseABackdrop'
    }
});


class BackdropLibrary extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleItemSelect'
        ]);
        this.state = {
            downloaded: [],
            data: getBackdropLibrary()
        };
    }
    componentDidMount () {
        this.downloadedMounted = true;
        loadDownloadedMedia('backdrops').then(downloaded => {
            if (this.downloadedMounted) this.setState({downloaded});
        })
            .catch(error => log.warn('Downloaded media catalog failed', error));

        if (this.state.data.then) {
            this.state.data.then(data => this.setState({
                data
            }));
        }
    }
    componentWillUnmount () {
        this.downloadedMounted = false;
    }
    handleItemSelect (item) {
        if (item.downloadedMedia) {
            return addDownloadedMedia(this.props.vm, item, 'backdrops')
                .then(() => { })
                .catch(error => log.error('Downloaded media import failed', item.name, error));
        }
        const vmBackdrop = {
            name: translateLibraryName('backdrops', item.name, this.props.intl.locale),
            rotationCenterX: item.rotationCenterX,
            rotationCenterY: item.rotationCenterY,
            bitmapResolution: item.bitmapResolution,
            skinId: null
        };
        // Do not switch to stage, just add the backdrop
        this.props.vm.addBackdrop(item.md5ext, vmBackdrop);
    }
    render () {
        return (
            <LibraryComponent
                libraryType="backdrops"
                data={this.state.data.then ? null : downloadedFirst([...this.state.data,
                    ...this.state.downloaded.map(item =>
                    localizeDownloadedItem(item, this.props.intl.locale))])}
                id="backdropLibrary"
                tags={this.state.downloaded.length ? [downloadedTag, ...backdropTags] : backdropTags}
                title={this.props.intl.formatMessage(messages.libraryTitle)}
                onItemSelected={this.handleItemSelect}
                onRequestClose={this.props.onRequestClose}
            />
        );
    }
}

BackdropLibrary.propTypes = {
    intl: intlShape.isRequired,
    onRequestClose: PropTypes.func,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default injectIntl(BackdropLibrary);
