FROM golang:1.22

WORKDIR /app

ENV GOPROXY=https://goproxy.cn,direct
ENV GOSUMDB=sum.golang.google.cn

COPY . .

RUN go mod tidy
RUN go build -o server main.go

EXPOSE 8080

CMD ["./server"]
