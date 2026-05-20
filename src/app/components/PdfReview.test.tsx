/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import PdfReview from './PdfReview';

describe('PdfReview', () => {
  const testPdfUrl = 'https://example.com/document.pdf';

  describe('static rendering', () => {
    it('should render the root container div', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('<div');
      expect(html).toContain('flex flex-col justify-center mt-8');
    });

    it('should render the "Forstørr" button', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('Forstørr');
      expect(html).toContain('<button');
    });

    it('should render the preview iframe with correct src', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain(`src="${testPdfUrl}#view=FitH"`);
    });

    it('should render the preview iframe with correct dimensions', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('width="400"');
      expect(html).toContain('height="400"');
    });

    it('should render the preview iframe with correct title', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('title="PDF Preview"');
    });

    it('should render the preview iframe with border and cursor classes', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('cursor-pointer');
      expect(html).toContain('border-2');
      expect(html).toContain('border-gray-300');
    });

    it('should not render the modal when it is closed by default', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).not.toContain('Enlarged PDF');
      expect(html).not.toContain('bg-black');
    });
  });

  describe('pdfUrl prop handling', () => {
    it('should use the provided pdfUrl in the iframe src', () => {
      const customUrl = 'https://myserver.com/files/report.pdf';
      const html = renderToString(<PdfReview pdfUrl={customUrl} />);
      expect(html).toContain(`src="${customUrl}#view=FitH"`);
    });

    it('should handle empty string pdfUrl', () => {
      const html = renderToString(<PdfReview pdfUrl="" />);
      expect(html).toContain('src="#view=FitH"');
    });

    it('should handle pdfUrl with query parameters', () => {
      const urlWithParams = 'https://example.com/doc.pdf?token=abc123';
      const html = renderToString(<PdfReview pdfUrl={urlWithParams} />);
      expect(html).toContain(`src="${urlWithParams}#view=FitH"`);
    });
  });

  describe('structure and styling', () => {
    it('should render the root container with flex column layout', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('flex flex-col');
    });

    it('should render the root container with top margin', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('mt-8');
    });

    it('should render the root container with justify-center', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('justify-center');
    });
  });

  describe('accessibility', () => {
    it('should render the preview iframe with a descriptive title', () => {
      const html = renderToString(<PdfReview pdfUrl={testPdfUrl} />);
      expect(html).toContain('title="PDF Preview"');
    });
  });
});
