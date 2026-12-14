import { Component } from '@angular/core';

/**
 * Trang chủ tạm thời của M0. Danh sách chủ đề thật sẽ đến từ API ở M2,
 * nên ở đây không hard-code nội dung bài học.
 */
@Component({
  selector: 'app-home-page',
  template: `
    <h1>Khám phá cơ thể</h1>
    <p>Hiểu cơ chế các bộ phận cơ thể bằng mô hình tương tác.</p>
  `,
})
export default class HomePage {}
