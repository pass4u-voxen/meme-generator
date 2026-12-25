// 내려받은 파일로 열 때만 쓰는 저장 기능. Claude 페이지의 저장 대신 브라우저의 보통 내려받기를 써요.
window.claude ??= {
  use: async name => name !== 'downloads' ? null : {
    async save({ filename, data }) {
      const a = document.createElement('a'), url = URL.createObjectURL(data);
      a.href = url; a.download = filename; a.hidden = true; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    },
  },
};
