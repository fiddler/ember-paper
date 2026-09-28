/* eslint-disable ember/no-classic-components, ember/no-component-lifecycle-hooks, ember/no-mixins, ember/no-runloop, ember/require-tagless-components, prettier/prettier */
/**
 * @module ember-paper
 */
import Component from '@ember/component';

import { bind } from '@ember/runloop';
import Translate3dMixin from '../mixins/translate3d-mixin';

/**
 * @class PaperDialogInner
 * @extends Ember.Component
 * @uses Translate3dMixin
 */
export default Component.extend(Translate3dMixin, {
  tagName: 'md-dialog',
  classNames: ['md-default-theme'],
  classNameBindings: ['contentOverflow:md-content-overflow', 'fullscreen:md-dialog-fullscreen'],

  onTranslateFromEnd() {
    if (this.focusOnOpen) {
      let focusableElements = this.element.querySelectorAll('[autofocus]');
      let toFocus = focusableElements[focusableElements.length - 1];
      if (!toFocus) {
        let focusableButtons = this.element.querySelectorAll('md-dialog-actions button');
        toFocus = focusableButtons[focusableButtons.length - 1];
      }
      if (toFocus) {
        toFocus.focus();
      }
    }
  },

  onTranslateToEnd(origin) {
    if (origin) {
      origin.focus();
    }
  },

  didInsertElement() {
    this._super(...arguments);
    this.checkContentOverflow();
    // content overflow might change depending on load of images inside dialog.
    this._imageElements = this.element.querySelectorAll('img');
    this._checkContentOverflowOnLoad = bind(this, this.checkContentOverflow);
    this._imageElements.forEach((image) => {
      image.addEventListener('load', this._checkContentOverflowOnLoad);
    });

  },

  willDestroyElement() {
    // Profile navigation can detach the original images before teardown.
    // Remove listeners from the nodes we subscribed to, not the current DOM.
    this._imageElements.forEach((image) => {
      image.removeEventListener('load', this._checkContentOverflowOnLoad);
    });
    this._imageElements = null;
    this._checkContentOverflowOnLoad = null;
    this._super(...arguments);
  },

  checkContentOverflow() {
    if (this.isDestroying || this.isDestroyed || !this.element) {
      return;
    }
    let content = this.element.querySelector('md-dialog-content');
    if (content) {
      this.set('contentOverflow', content.scrollHeight > content.clientHeight);
    }
  }
});
