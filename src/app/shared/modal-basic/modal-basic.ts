import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-modal-basic',
  imports: [],
  templateUrl: './modal-basic.html',
  styleUrl: './modal-basic.scss',
})
export class ModalBasic {
  @Input() public onClickClose?: () => void;
  @Input() public width_modal:string = '700px';
  @Input() public height_modal:string = '700px';
  getStylePopup(){
    return `width:${this.width_modal};max-height:${this.height_modal}`;
  }
}
