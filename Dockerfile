FROM python:3.15.0

WORKDIR /code
ADD ./requirements.txt /code/requirements.txt
RUN pip install -r requirements.txt
RUN npm install
RUN node build.js

ADD . /code

CMD ["python", "server.py"]